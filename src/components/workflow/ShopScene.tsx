"use client";

/*
 * Bespoke white-stage visual scenes for Design an E-Commerce Platform (Amazon):
 *   1. ShopIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Add to Cart, Checkout & Pay, Order Confirmed
 *   2. ShopPillarsScene   (Step 2, moments: 2) — Catalog & Search (Browse) vs Cart, Stock & Order (Buy) + At a glance + animated mini overview SVG
 *   3. ShopSizingScene    (Step 3, moments: 6) — Scope, 10M DAU, 100:1 Browse/Buy, Catalog Size, Flash Sale Peak, Stock Lock Math
 *   4. ShopArchScene      (Step 5, moments: 6) — Basic, Search Index, Redis Cart, Inventory Reserve, Payment & Idempotency, Async Fulfillment
 *   5. ShopTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: Reserve on Cart vs Pay, SQL vs NoSQL Catalog, Double-Charge Guard, Flash Sale Queue
 *   6. ShopChooseScene    (Step 7, moments: 4) — Flash Sale Drop, Huge Catalog, Global Marketplace, Digital Downloads
 *   7. ShopInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./ShopScene.module.css";

/* ============================================================================
 * 1. STEP 1 — WHAT IS AN E-COMMERCE PLATFORM? (Phone App ↔ Stock Lock ↔ Receipt)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Add to Cart", "3 · Checkout & Pay", "4 · Order Confirmed"] as const;

const SHOP_ITEMS = [
  {
    id: "sneakers" as const,
    chip: "Sneakers · $89",
    name: "CloudRun Sneakers",
    sub: "Size 9 · White",
    price: "$89",
    eta: "Arrives Thu",
    bg: "#dfebf9",
    accent: "#1e3568",
  },
  {
    id: "headphones" as const,
    chip: "Headphones · $129",
    name: "QuietWave Headphones",
    sub: "Matte Sand · Wireless",
    price: "$129",
    eta: "Arrives Fri",
    bg: "#f2eaf9",
    accent: "#4f3285",
  },
  {
    id: "backpack" as const,
    chip: "Backpack · $59",
    name: "DayTrip Backpack",
    sub: "20L · Water-Safe",
    price: "$59",
    eta: "Arrives Thu",
    bg: "#e2f2d7",
    accent: "#244019",
  },
] as const;

type ShopItemId = (typeof SHOP_ITEMS)[number]["id"];

function ProductGlyph({ id }: { id: ShopItemId }) {
  if (id === "sneakers") {
    return (
      <g>
        {/* Crisp matte-pastel sneaker */}
        <ellipse cx="0" cy="24" rx="42" ry="6" fill="rgba(42,38,34,0.1)" />
        <path
          d="M -38 14 C -36 -4 -22 -16 -8 -16 L 6 -16 C 12 -6 22 -2 36 2 C 42 4 44 10 42 16 L -38 16 Z"
          fill="#fff"
          stroke="#2a2622"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M -38 14 L 42 14 C 42 20 38 22 30 22 L -32 22 C -37 22 -39 19 -38 14 Z"
          fill="#fff3d6"
          stroke="#2a2622"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M -18 4 C -6 8 8 4 20 -2" stroke="#1e3568" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M -8 -10 L 0 -10 M -5 -5 L 3 -5" stroke="#2a2622" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "headphones") {
    return (
      <g>
        <ellipse cx="0" cy="25" rx="34" ry="5.5" fill="rgba(42,38,34,0.1)" />
        <path
          d="M -24 6 C -24 -16 -12 -24 0 -24 C 12 -24 24 -16 24 6"
          fill="none"
          stroke="#2a2622"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M -24 6 C -24 -16 -12 -24 0 -24 C 12 -24 24 -16 24 6"
          fill="none"
          stroke="#d8c7f2"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <rect x="-32" y="2" width="14" height="20" rx="6" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
        <rect x="18" y="2" width="14" height="20" rx="6" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
        <rect x="-27" y="6" width="5" height="12" rx="2.5" fill="#4f3285" />
        <rect x="22" y="6" width="5" height="12" rx="2.5" fill="#4f3285" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx="0" cy="26" rx="30" ry="5.5" fill="rgba(42,38,34,0.1)" />
      <path d="M -9 -18 C -9 -26 9 -26 9 -18" fill="none" stroke="#2a2622" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="-22" y="-17" width="44" height="40" rx="12" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
      <rect x="-15" y="1" width="30" height="15" rx="6" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
      <path d="M -11 6 L 11 6" stroke="#244019" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="0" cy="-7" r="3" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.4" />
    </g>
  );
}

export function ShopIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [itemIdx, setItemIdx] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  const item = SHOP_ITEMS[itemIdx];
  const isPain = step === 0;
  const isHolding = step === 2;
  const isConfirmed = step === 3;
  const focusStore = step >= 2;

  const pickItem = (i: number) => {
    setItemIdx(i);
    setRetryCount(0);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how an online store like <b>Amazon</b> protects the <b>last pair of sneakers</b> from your phone to the store shelf — switch items, test a shaky double-tap, or step 1→4 to stop <b>&ldquo;Sold out after paying!&rdquo;</b>
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="End-user shopping story steps">
            {INTRO_STEPS.map((label, i) => (
              <button
                key={label}
                type="button"
                className={s.pillCompact}
                aria-pressed={step === i}
                onClick={() => {
                  setRetryCount(0);
                  onPick?.(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.dualShopGrid}>
          {/* LEFT SMARTPHONE: SHOPPING PHONE APP */}
          <div
            className={s.mobileDevice}
            data-focus={!focusStore}
            data-point-now={!focusStore ? "" : undefined}
            data-point-under={!focusStore ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 1 : step)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Shop App</span>
                <span
                  className={s.rolePill}
                  data-tone={isPain ? "bad" : isConfirmed ? "online" : isHolding ? "ping" : undefined}
                >
                  {isPain ? "2 tapping!" : isConfirmed ? "Paid ✓" : isHolding ? "Held 09:59" : "Bag (1)"}
                </span>
              </div>

              {/* PRODUCT SHOWCASE CANVAS */}
              <svg
                className={s.productCanvas}
                viewBox="0 0 264 114"
                role="img"
                aria-label={`${item.name} product preview showing live stock status`}
              >
                <rect x="0" y="0" width="264" height="114" fill="#fbf8f2" />
                <rect
                  x="12"
                  y="10"
                  width="240"
                  height="94"
                  rx="14"
                  fill={isPain ? "#fdebe8" : item.bg}
                  stroke={isPain ? "#c96f62" : "#d5cab9"}
                  strokeWidth="1.2"
                />

                {/* Top-left rating badge */}
                <rect x="20" y="18" width="54" height="17" rx="8.5" fill="#fff" stroke="#2a2622" strokeWidth="1.1" />
                <text x="47" y="29.5" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#2a2622">
                  ★ 4.9 · Top
                </text>

                {/* Top-right live stock pill */}
                <rect
                  x="154"
                  y="18"
                  width="90"
                  height="17"
                  rx="8.5"
                  fill={isPain ? "#fce0dc" : isConfirmed ? "#e2f2d7" : "#fff3d6"}
                  stroke={isPain ? "#a8402f" : isConfirmed ? "#244019" : "#b7852b"}
                  strokeWidth="1.2"
                />
                <text
                  x="199"
                  y="29.5"
                  textAnchor="middle"
                  fontSize="8.1"
                  fontWeight="800"
                  fill={isPain ? "#7c271b" : isConfirmed ? "#244019" : "#6b4910"}
                >
                  {isPain
                    ? "Stock: 1 left!"
                    : isConfirmed
                      ? "0 left · Yours ✓"
                      : isHolding
                        ? "Held · 10 min"
                        : "Stock: 1 left"}
                </text>

                {/* Center product illustration */}
                <g transform="translate(132, 62)">
                  <ProductGlyph id={item.id} />
                </g>

                {/* Step 0: Two simultaneous shoppers grabbing the last pair */}
                {isPain && (
                  <>
                    <g transform="translate(46, 72)">
                      <circle r="13" fill="rgba(168, 64, 47, 0.16)">
                        <animate attributeName="r" values="9;18;9" dur="1.3s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.85;0.1;0.85" dur="1.3s" repeatCount="indefinite" />
                      </circle>
                      <rect x="-24" y="-9" width="48" height="18" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                      <text x="0" y="3" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#7c271b">
                        You tap!
                      </text>
                    </g>
                    <g transform="translate(218, 72)">
                      <circle r="13" fill="rgba(168, 64, 47, 0.16)">
                        <animate attributeName="r" values="9;18;9" dur="1.3s" begin="0.15s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.85;0.1;0.85" dur="1.3s" begin="0.15s" repeatCount="indefinite" />
                      </circle>
                      <rect x="-25" y="-9" width="50" height="18" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                      <text x="0" y="3" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#7c271b">
                        Alex taps!
                      </text>
                    </g>
                  </>
                )}

                {/* Step 1: Floating Bag badge */}
                {step === 1 && (
                  <g transform="translate(216, 78)">
                    <rect x="-26" y="-10" width="52" height="20" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                    <text x="0" y="3" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1e3568">
                      +1 In Bag
                    </text>
                  </g>
                )}

                {/* Step 2: Lock badge */}
                {isHolding && (
                  <g transform="translate(212, 78)">
                    <rect x="-30" y="-10" width="60" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                    <text x="0" y="3" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#6b4910">
                      🔒 1× Hold
                    </text>
                  </g>
                )}

                {/* Step 3: Confirmed ribbon */}
                {isConfirmed && (
                  <g transform="translate(212, 78)">
                    <rect x="-31" y="-10" width="62" height="20" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                    <text x="0" y="3" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#244019">
                      ✓ Packed
                    </text>
                  </g>
                )}
              </svg>

              {/* AUTHENTIC SHOPPING BOTTOM SHEET */}
              <div className={s.bottomSheet}>
                {/* Item switcher chips */}
                <div className={s.itemChips}>
                  {SHOP_ITEMS.map((it, i) => (
                    <button
                      key={it.id}
                      type="button"
                      className={s.itemChip}
                      aria-pressed={itemIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickItem(i);
                      }}
                    >
                      {it.chip}
                    </button>
                  ))}
                </div>

                {/* Product title + price strip */}
                <div className={s.productSummaryBar}>
                  <div>
                    <b>{item.name}</b>
                    <small>{item.sub} · Free 2-day</small>
                  </div>
                  <span className={s.priceTag}>{item.price}</span>
                </div>

                {isPain && (
                  <>
                    <div className={s.shopAlertCard} data-tone="bad">
                      <div className={s.alertTitle}>
                        <span>⚠ &ldquo;Sold out after paying!&rdquo;</span>
                        <span>2× taps</span>
                      </div>
                      <span className={s.alertMeta}>
                        You &amp; Alex grabbed the last unit at the exact same second — shaky Wi-Fi even charged the card twice!
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.shopCtaBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPick?.(1);
                      }}
                    >
                      Fix It: Add to Bag Safely →
                    </button>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className={s.dualBtnRow}>
                      <button
                        type="button"
                        className={s.bagBtn}
                        aria-pressed="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPick?.(1);
                        }}
                      >
                        Add to Bag ✓
                      </button>
                      <button
                        type="button"
                        className={s.buyNowBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          onPick?.(2);
                        }}
                      >
                        Buy Now · {item.price} →
                      </button>
                    </div>
                    <div className={s.shopAlertCard} data-tone="info">
                      <span className={s.alertMeta}>
                        Saved in your bag across phone &amp; laptop. Shelf stays at <b>1 left</b> until you tap <b>Buy Now</b>.
                      </span>
                    </div>
                  </>
                )}

                {isHolding && (
                  <>
                    <div className={s.shopAlertCard} data-tone="warn">
                      <div className={s.alertTitle}>
                        <span>🔒 Held for you · 10:00</span>
                        <span>1× charge only</span>
                      </div>
                      <span className={s.alertMeta}>
                        {retryCount > 0
                          ? `Retry #${retryCount} blocked! Unique receipt tag kept your charge at 1× ${item.price} ✓`
                          : `Last unit is reserved behind the counter while your ${item.price} card check completes.`}
                      </span>
                    </div>
                    <div className={s.dualBtnRow}>
                      <button
                        type="button"
                        className={s.retryBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          setRetryCount((c) => c + 1);
                        }}
                      >
                        Test Retry ({retryCount})
                      </button>
                      <button
                        type="button"
                        className={s.buyNowBtn}
                        data-tone="ok"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPick?.(3);
                        }}
                      >
                        Pay {item.price} →
                      </button>
                    </div>
                  </>
                )}

                {isConfirmed && (
                  <>
                    <div className={s.confirmedStrip}>
                      <div>
                        <b>✓ Order #AMZ-9042 Confirmed</b>
                        <div style={{ fontSize: "8.9px" }}>Paid {item.price} once · {item.eta}</div>
                      </div>
                      <b>PAID</b>
                    </div>
                    <button
                      type="button"
                      className={s.shopCtaBtn}
                      data-tone="ok"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRetryCount(0);
                        onPick?.(0);
                      }}
                    >
                      Shop Another Item ↺
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE LIVE STOCK LOCK BRIDGE */}
          <div className={s.lockBridge} aria-hidden="true">
            <span
              className={s.signalLabel}
              data-tone={isPain ? "pain" : isConfirmed ? "ok" : isHolding ? "ping" : "info"}
            >
              {isPain ? "No lock" : isConfirmed ? "Locked ✓" : isHolding ? "Hold 10m" : "In bag"}
            </span>
            <svg width="48" height="26" viewBox="0 0 48 26">
              <path
                d="M 4 13 L 44 13"
                stroke={isPain ? "#c96f62" : isConfirmed ? "#244019" : isHolding ? "#b7852b" : "#1e3568"}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {isPain ? (
                <>
                  <circle cx="17" cy="13" r="3.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1" />
                  <circle cx="31" cy="13" r="3.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1" />
                  <text x="24" y="10" textAnchor="middle" fontSize="9" fontWeight="900" fill="#7c271b">
                    ✕
                  </text>
                </>
              ) : (
                <circle
                  r="3.8"
                  fill={isConfirmed ? "#244019" : isHolding ? "#b7852b" : "#1e3568"}
                  stroke="#2a2622"
                  strokeWidth="1"
                >
                  <animateMotion
                    dur="1.4s"
                    repeatCount="indefinite"
                    path={isConfirmed ? "M 44 13 L 4 13" : "M 4 13 L 44 13"}
                  />
                </circle>
              )}
            </svg>
            <span className={s.signalLabel}>
              {isPain ? "2× clash" : isConfirmed ? "0 left" : isHolding ? "1× pay" : "1 left"}
            </span>
          </div>

          {/* RIGHT PANEL: LIVE STORE INVENTORY & ORDER CONFIRMATION RECEIPT */}
          <div
            className={s.mobileDevice}
            data-store="true"
            data-focus={focusStore}
            data-point-now={focusStore ? "" : undefined}
            data-point-under={focusStore ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>Live Store Inventory</span>
                <span
                  className={s.rolePill}
                  data-tone={isPain ? "bad" : isConfirmed ? "online" : isHolding ? "ping" : undefined}
                >
                  {isPain ? "Oversold -1!" : isConfirmed ? "0 · Sold Out" : isHolding ? "Reserved 10m" : "1 on shelf"}
                </span>
              </div>

              {/* LIVE SHELF / STOCK LOCK VISUAL */}
              <div className={s.inventoryPanel}>
                <div className={s.shelfHeader}>
                  <span>Shelf · {item.name}</span>
                  <span
                    className={s.shelfCountPill}
                    data-tone={isPain ? "bad" : isConfirmed ? "ok" : isHolding ? "warn" : "info"}
                  >
                    {isPain ? "Stock: -1" : isConfirmed ? "Stock: 0" : isHolding ? "Held: 1" : "Stock: 1"}
                  </span>
                </div>

                {/* Live Stock Meter Row */}
                <div className={s.shelfSlotRow}>
                  <div
                    className={s.shelfBox}
                    data-tone={isPain ? "bad" : isConfirmed ? "ok" : isHolding ? "warn" : "info"}
                  >
                    <span className={s.shelfBoxIcon} aria-hidden="true">
                      {isPain ? "⚠" : isConfirmed ? "📦" : isHolding ? "🔒" : "👟"}
                    </span>
                    <div className={s.shelfBoxMeta}>
                      <b>
                        {isPain
                          ? "1 box sold to 2 buyers!"
                          : isConfirmed
                            ? "Box packed for You"
                            : isHolding
                              ? "Reserved for 10 min ✓"
                              : "1 box open on shelf"}
                      </b>
                      <small>
                        {isPain
                          ? `You + Alex both got charged ${item.price}`
                          : isConfirmed
                            ? "Alex now sees Out of Stock"
                            : isHolding
                              ? "Alex blocked · Zero overselling!"
                              : "Not locked yet while browsing"}
                      </small>
                    </div>
                  </div>
                </div>

                {/* Two Shoppers Status Pills */}
                <div className={s.shopperRaceRow}>
                  <div className={s.raceChip} data-tone={isPain ? "bad" : isConfirmed || isHolding ? "ok" : "info"}>
                    <span>You</span>
                    <b>{isPain ? "Paid · Cancelled!" : isConfirmed ? "Order #AMZ-9042" : isHolding ? "Holding #1 ✓" : "In Bag"}</b>
                  </div>
                  <div className={s.raceChip} data-tone={isPain ? "bad" : "neutral"}>
                    <span>Alex</span>
                    <b>{isPain ? "Paid · No box!" : isConfirmed || isHolding ? "Sees Sold Out ✓" : "Browsing"}</b>
                  </div>
                </div>
              </div>

              {/* ORDER CONFIRMATION RECEIPT TICKET */}
              <div className={s.receiptWrap}>
                <div
                  className={s.receiptCard}
                  data-tone={isPain ? "bad" : isConfirmed ? "ok" : isHolding ? "warn" : "idle"}
                >
                  <div className={s.receiptHead}>
                    <span>
                      {isPain
                        ? "✕ Failed Receipt"
                        : isConfirmed
                          ? "✓ Order Receipt · #AMZ-9042"
                          : isHolding
                            ? "🔒 Hold Ticket · 10:00"
                            : "🧾 Checkout Preview"}
                    </span>
                    <span className={s.receiptTag}>
                      {isPain ? "2× charged" : isConfirmed ? "Zero oversell" : isHolding ? "1× safe pay" : "Unpaid"}
                    </span>
                  </div>

                  <div className={s.receiptDivider} />

                  <div className={s.receiptLine}>
                    <span>1× {item.name}</span>
                    <b>{item.price}</b>
                  </div>
                  <div className={s.receiptLine}>
                    <span>{isPain ? "Store promise" : isConfirmed ? "Delivery" : isHolding ? "Stock lock" : "Status"}</span>
                    <span>
                      {isPain
                        ? "Broken · Refund needed"
                        : isConfirmed
                          ? `Packing · ${item.eta}`
                          : isHolding
                            ? "Reserved for 10 min ✓"
                            : "Waiting for Buy Now"}
                    </span>
                  </div>

                  <div className={s.receiptFoot}>
                    {isPain && "Without a stock lock, two shoppers buy the same last item!"}
                    {step === 1 && "Cart stays fast; lock happens only when you tap Buy Now."}
                    {isHolding && "Even if Wi-Fi retries Pay, the receipt tag prevents double charges."}
                    {isConfirmed && "Inventory drops 1 → 0 permanently. Warehouse starts packing!"}
                  </div>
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
              <span className={s.introBenefitPill}>Easy browsing</span>
              <span className={s.introBenefitPill}>10-min stock hold</span>
              <span className={s.introBenefitPill}>No double charge</span>
              <span className={s.introBenefitPill}>Zero overselling</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Amazon</span>
              <span className={s.introAppPill}>Flipkart</span>
              <span className={s.introAppPill}>Shopify</span>
              <span className={s.introAppPill}>eBay</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full shopper journey! Ready to see how engineers build it?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — TWO CORE PATHS: BROWSE vs BUY (moments: 2)
 * ========================================================================== */

const SHOP_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Catalog & Search (Browse)",
    icon: "/icons/shop/shopping-cart.jpg",
    badge: "GET /search · 100× Hot",
    meta: "Search millions of products, filter by price & brand, and load product pages in under 150 ms",
    heading: "Catalog & Search (Browse) — At a glance",
    tag: "~30,000 reads/sec · Eventual OK",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like walking through bright store aisles and reading shelf labels — hundreds of shoppers look at the same shoes at once without locking the shelf.",
      },
      {
        label: "What happens",
        text: "App calls GET /search?q=sneakers or GET /products/42; CDN (Content Delivery Network), Redis cache, and Elasticsearch answer without touching the checkout database.",
      },
      {
        label: "100:1 Browse-to-Buy Ratio",
        text: "100 people browse and compare items for every 1 person who actually buys — so read speed, caching, and flexible product attributes dominate this path.",
      },
      {
        label: "Freshness rule",
        text: "Eventual consistency (1–3 seconds lag on a product description or review count) is completely fine and lets reads scale horizontally.",
      },
    ],
    pro: "Caching hot product pages in Redis + CDN + Elasticsearch handles massive browsing spikes effortlessly.",
    con: "Never run checkout stock deductions on the search index — stale counts there will oversell limited items.",
  },
  {
    id: "server" as const,
    title: "2 · Cart, Stock & Order (Buy)",
    icon: "/icons/shop/inventory-box.jpg",
    badge: "POST /checkout · ACID",
    meta: "Reserve inventory atomically, charge the card exactly once, and hand off fulfillment asynchronously",
    heading: "Cart, Stock & Order (Buy) — At a glance",
    tag: "~300 orders/sec · Strong Consistency",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like the cashier counter: one person scans the last box, stamps your receipt once, and hands it to the warehouse to ship.",
      },
      {
        label: "What happens",
        text: "Cart lives in fast Redis; on POST /checkout, a SQL (Structured Query Language) ACID (Atomicity, Consistency, Isolation, Durability) transaction checks stock, locks 1 unit, and calls Payment with an idempotency key.",
      },
      {
        label: "Zero Oversell Guarantee",
        text: "Atomic conditional SQL update (UPDATE inventory SET qty = qty - 1 WHERE sku = ? AND qty >= 1) makes negative stock mathematically impossible.",
      },
      {
        label: "Async Post-Order",
        text: "Once paid, publish an OrderConfirmed event to Kafka so email receipts, warehouse packing, and analytics run asynchronously without slowing checkout.",
      },
    ],
    pro: "Separating strict SQL inventory & idempotent payments from browsing keeps money and stock 100% accurate.",
    con: "Holding a database row lock across a slow external payment gateway call will freeze checkout during flash sales.",
  },
] as const;

export function ShopPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SHOP_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = SHOP_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split an E-Commerce platform into two opposite worlds: ultra-fast, eventually consistent <b>Catalog &amp; Search (Browse)</b> at 100× read volume, and strictly consistent <b>Cart, Stock &amp; Order (Buy)</b> where zero overselling and zero double-charging are non-negotiable.
        </span>
      </div>

      <div className={s.grid2}>
        {SHOP_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Browse path flow: GET search and product requests hit CDN, Redis cache, and Elasticsearch at 30,000 reads per second">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#7b2541" strokeWidth="2.2" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#b7852b" strokeWidth="2.0" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.95s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.95s" repeatCount="indefinite" begin="-0.55s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.2s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.6s" path="M 358 76 L 414 86" />
              </circle>

              {/* Shopper */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Browse &amp; Search</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">~30,000 reads/sec</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">100:1 Browse/Buy</text>

              {/* Catalog API */}
              <rect x="210" y="22" width="148" height="74" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
              <text x="284" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2a2622">Catalog Service</text>
              <text x="284" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">CDN + Read Replicas</text>
              <text x="284" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">&lt; 150 ms target ✓</text>

              {/* Redis + CDN */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.4" fontWeight="800" fill="#7b2541">Redis + CDN Product Cache</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Hot product pages &amp; images (~5 ms ✓)</text>

              {/* Elasticsearch */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="428" y="83" fontSize="10.2" fontWeight="800" fill="#6b4910">Elasticsearch Inverted Index</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Full-text search, facets &amp; typo match</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Buy path flow: POST checkout goes from Order Service to SQL Inventory Lock, Idempotent Payment, and Kafka Fulfillment">
              {/* Wires painted BEFORE nodes */}
              <path d="M 150 59 L 198 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 352 59 L 400 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 544 59 L 580 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#244019" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 150 59 L 198 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 352 59 L 400 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 544 59 L 580 59" />
              </circle>

              {/* Checkout */}
              <rect x="14" y="22" width="136" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="82" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">POST /checkout</text>
              <text x="82" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">~300 orders/sec</text>
              <text x="82" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Idempotency Key</text>

              {/* Inventory SQL */}
              <rect x="198" y="18" width="154" height="82" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="275" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">SQL Stock Reserve</text>
              <text x="275" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">WHERE qty &gt;= 1</text>
              <text x="275" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Zero oversell ✓</text>

              {/* Payment */}
              <rect x="400" y="22" width="144" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="472" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Payment PSP</text>
              <text x="472" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Charge 1× safely</text>
              <text x="472" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Retry-safe ✓</text>

              {/* Kafka Async */}
              <rect x="580" y="24" width="88" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="624" y="52" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">Kafka</text>
              <text x="624" y="70" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#1e3568">Ship + Email</text>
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
 * 3. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & FLASH SALE MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start an E-Commerce interview by locking scope: Product search & browsing (< 150 ms), persistent Shopping Cart, strongly consistent Inventory & Checkout (zero overselling, zero double-charging), and async Order Fulfillment.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 10M DAU",
    state: "Traffic baseline",
    tone: "ok" as const,
    note: "Assume 10 million DAU (Daily Active Users) with each shopper viewing ~25 product/search pages per day → 250 million browse requests/day ≈ 3,000 average QPS (Queries Per Second), peaking at ~30,000 browse QPS during evening traffic.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · 100:1 Ratio",
    state: "Browse vs Buy",
    tone: "warn" as const,
    note: "Classic e-commerce funnel: ~100 product views for every 1 completed purchase! That means ~30,000 browse QPS vs ~300 checkout orders/sec. Never put both workloads on the same database — cache reads aggressively and isolate writes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Catalog Size",
    state: "~500 GB + Media",
    tone: "db" as const,
    note: "Assume 50 million SKUs (Stock Keeping Units) × ~10 KB (Kilobytes) of JSON (JavaScript Object Notation) attributes = ~500 GB (Gigabytes) of product metadata, plus ~50 TB (Terabytes) of product photos served from Object Storage (S3) + CDN (Content Delivery Network).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Flash Sale",
    state: "50× Hot-SKU Spike",
    tone: "bad" as const,
    note: "During a Prime Day or sneaker drop, 50,000 buyers click Buy on 1 single SKU in the same second (50× normal peak) while only 1,000 units exist! A single SQL database row lock melts unless protected by a Redis atomic counter or Virtual Queue.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Stock Lock",
    state: "Atomic Reservation",
    tone: "cache" as const,
    note: "Stock lock math: a single SQL row handles ~500–1,000 atomic updates/sec safely, whereas Redis DECR handles 100,000+ ops/sec in RAM (Random Access Memory). Reserve stock with a 10-minute TTL (Time To Live) so abandoned carts auto-return inventory!",
    anchor: { x: 340, y: 254 },
  },
];

export function ShopSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : idx === 3 ? "db" : idx === 4 ? "bad" : "cache";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second e-commerce math: 10M DAU (Daily Active Users), 100:1 browse-to-buy ratio (~30,000 browse QPS vs ~300 orders/sec), 50M SKUs (~500 GB metadata + 50 TB photos), and hot-SKU flash sale lock math.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing &amp; Flash Sale Lock Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="E-Commerce capacity sizing, 100 to 1 browse to buy ratio, catalog size, flash sale spike, and stock lock math">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Search & Catalog", d: "Keyword search, filters, product pages" },
                    { t: "2. Shopping Cart", d: "Fast add/remove synced across devices" },
                    { t: "3. Checkout & Pay", d: "Reserve stock + charge card 1× safely" },
                    { t: "4. Order Tracking", d: "Receipt, warehouse dispatch & status" },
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
                    { t: "Fast Browsing", d: "< 150 ms search & product page loads" },
                    { t: "Zero Overselling", d: "Strong ACID consistency on stock counts" },
                    { t: "Zero Double-Charge", d: "Idempotent payment keys on every retry" },
                    { t: "Flash-Sale Ready", d: "Survive 50× spikes on a single hot SKU" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 10M DAU */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">10M DAU (Daily Active Users) → Traffic Funnel Math</text>

                  <rect x="40" y="66" width="174" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="127" y="92" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1e3568">10M DAU</text>
                  <text x="127" y="114" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">~25 views / shopper / day</text>

                  <text x="232" y="106" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">→</text>

                  <rect x="250" y="66" width="180" height="68" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="92" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#6b4910">250M Views / Day</text>
                  <text x="340" y="114" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">≈ 3,000 avg QPS</text>

                  <text x="448" y="106" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">→</text>

                  <rect x="466" y="66" width="174" height="68" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="553" y="92" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#244019">~30K Peak QPS</text>
                  <text x="553" y="114" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#244019">Evening &amp; promo peak ✓</text>

                  <rect x="40" y="160" width="600" height="68" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />
                  <text x="56" y="184" fontSize="10.8" fontWeight="800" fill="#2a2622">Quick Rule of Thumb (86,400 seconds ≈ 10^5 sec/day)</text>
                  <text x="56" y="205" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    250M requests ÷ 10^5 sec ≈ 2,500–3,000 avg QPS · Plan 10× headroom (~30K QPS) for evening rushes!
                  </text>
                </>
              )}

              {/* STEP 3: 100:1 BROWSE/BUY */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">100:1 Browse-to-Buy Asymmetry Drives the Entire Architecture</text>

                  <text x="40" y="86" fontSize="11" fontWeight="800" fill="#1e3568">Browse &amp; Search</text>
                  <rect x="190" y="68" width="442" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="411" y="86" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">
                    ~30,000 reads/sec (CDN + Redis + Elasticsearch)
                  </text>
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 200 82 L 622 82" />
                  </circle>

                  <text x="40" y="138" fontSize="11" fontWeight="800" fill="#244019">Checkout &amp; Orders</text>
                  <rect x="190" y="120" width="442" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="190" y="120" width="48" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="248" y="138" fontSize="10.4" fontWeight="800" fill="#244019">
                    ~300 orders/sec (Strict SQL ACID + Idempotent Payment)
                  </text>

                  <rect x="40" y="172" width="290" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="56" y="194" fontSize="10.5" fontWeight="800" fill="#1e3568">Browse Path Priority</text>
                  <text x="56" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Speed &amp; availability — 2s stale data OK</text>

                  <rect x="348" y="172" width="292" height="60" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="364" y="194" fontSize="10.5" fontWeight="800" fill="#244019">Buy Path Priority</text>
                  <text x="364" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Exact stock &amp; money — zero oversell!</text>
                </>
              )}

              {/* STEP 4: CATALOG SIZE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Catalog Storage Math: 50 Million SKUs (Stock Keeping Units)</text>

                  <rect x="40" y="64" width="286" height="82" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="56" y="88" fontSize="11.4" fontWeight="800" fill="#4f3285">Product Metadata (~500 GB)</text>
                  <text x="56" y="108" fontSize="9.5" fontWeight="700" fill="#2a2622">50M SKUs × ~10 KB JSON document</text>
                  <text x="56" y="128" fontSize="9.1" fontWeight="700" fill="#4f3285">Stored in NoSQL (MongoDB / DynamoDB)</text>

                  <rect x="354" y="64" width="286" height="82" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="370" y="88" fontSize="11.4" fontWeight="800" fill="#1e3568">Product Images (~50 TB)</text>
                  <text x="370" y="108" fontSize="9.5" fontWeight="700" fill="#2a2622">50M SKUs × 5 photos × 200 KB</text>
                  <text x="370" y="128" fontSize="9.1" fontWeight="700" fill="#1e3568">Stored in S3 Object Storage + Edge CDN</text>

                  <rect x="40" y="164" width="600" height="68" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="188" fontSize="10.8" fontWeight="800" fill="#7b2541">Hot Product Cache (80/20 Rule): ~50 GB Redis RAM</text>
                  <text x="56" y="209" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Top 10% of products drive 80%+ of clicks → ~5M hot SKUs × 10 KB ≈ 50 GB Redis cluster serves pages in ~5 ms!
                  </text>
                </>
              )}

              {/* STEP 5: FLASH SALE PEAK */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#a8402f">Flash Sale Hot-SKU Problem: 50,000 Buyers Fighting for 1,000 Units</text>

                  {/* Wires BEFORE nodes */}
                  <path d="M 192 118 L 260 118" stroke="#a8402f" strokeWidth="2.6" fill="none" />
                  <path d="M 426 118 L 494 118" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="0.7s" repeatCount="indefinite" path="M 192 118 L 260 118" />
                  </circle>
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="0.7s" repeatCount="indefinite" begin="-0.35s" path="M 192 118 L 260 118" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 426 118 L 494 118" />
                  </circle>

                  <rect x="38" y="72" width="154" height="92" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="115" y="102" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">50K Buyers/sec</text>
                  <text x="115" y="122" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">All hit SKU #991</text>
                  <text x="115" y="142" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">50× normal spike!</text>

                  <rect x="260" y="66" width="166" height="104" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="343" y="94" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Waiting Room +</text>
                  <text x="343" y="112" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Redis DECR Gate</text>
                  <text x="343" y="134" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">49K rejected in RAM</text>
                  <text x="343" y="152" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">1,000 admitted ✓</text>

                  <rect x="494" y="72" width="148" height="92" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="568" y="102" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">SQL Inventory</text>
                  <text x="568" y="122" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">1,000 clean writes</text>
                  <text x="568" y="142" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Zero DB meltdown ✓</text>

                  <rect x="38" y="186" width="604" height="44" rx="11" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.3" />
                  <text x="340" y="212" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    Why? Sharding cannot split 1 hot SKU across 10 servers — Redis atomic counter + Queue shields SQL!
                  </text>
                </>
              )}

              {/* STEP 6: STOCK LOCK MATH */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Stock Lock Math: Atomic SQL + 10-Minute Reservation TTL</text>

                  <rect x="40" y="64" width="290" height="84" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="56" y="88" fontSize="11" fontWeight="800" fill="#4f3285">1. Normal SKU: Atomic SQL Update</text>
                  <text x="56" y="108" fontSize="9.2" fontWeight="800" fill="#2a2622">UPDATE stock SET qty = qty - 1</text>
                  <text x="56" y="124" fontSize="9.2" fontWeight="800" fill="#4f3285">WHERE sku = 42 AND qty &gt;= 1</text>
                  <text x="56" y="140" fontSize="8.8" fontWeight="700" fill="#4f473f">~500–1,000 safe updates/sec per row ✓</text>

                  <rect x="350" y="64" width="290" height="84" rx="13" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="366" y="88" fontSize="11" fontWeight="800" fill="#7b2541">2. Flash SKU: Redis Lua DECR</text>
                  <text x="366" y="108" fontSize="9.2" fontWeight="800" fill="#2a2622">if qty &gt;= 1 then DECR qty</text>
                  <text x="366" y="124" fontSize="9.2" fontWeight="800" fill="#7b2541">100,000+ atomic ops/sec in RAM</text>
                  <text x="366" y="140" fontSize="8.8" fontWeight="700" fill="#4f473f">Flush winning orders to SQL async ✓</text>

                  <rect x="40" y="166" width="600" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="56" y="190" fontSize="10.8" fontWeight="800" fill="#244019">3. 10-Minute Reservation TTL (Time To Live) Prevents Ghost Stock</text>
                  <text x="56" y="211" fontSize="9.4" fontWeight="700" fill="#2a2622">
                    Insert reservation row with expires_at = now + 10m → if payment fails or buyer closes tab, stock auto-releases!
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Browse (30K QPS)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Buy (300/sec)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis RAM</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Flash Spike</span>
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
 * 4. STEP 4 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Basic",
    state: "MVP · Single DB",
    tone: "info" as const,
    latency: "~90 ms",
    latencyTone: "client" as const,
    note: "Start simple: Shopper → API Gateway → Store App → Single SQL Database. Clean for early launch, but LIKE '%sneakers%' search queries will crush CPU and block checkout transactions at scale.",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "2 · Search Index",
    state: "< 80 ms · Browse",
    tone: "warn" as const,
    latency: "~60 ms ✓",
    latencyTone: "warn" as const,
    note: "Add Elasticsearch + CDN (Content Delivery Network) for product search and photos! Catalog updates stream via CDC (Change Data Capture) into Elasticsearch so 30,000 browse QPS never touch the SQL database.",
    anchor: { x: 530, y: 18 },
  },
  {
    pill: "3 · Redis Cart",
    state: "~5 ms · Fast Cart",
    tone: "cache" as const,
    latency: "~5 ms ✓",
    latencyTone: "cache" as const,
    note: "Move Shopping Carts to Redis RAM (Random Access Memory) with a 30-day TTL (Time To Live). Cart reads/writes happen constantly during browsing and don't need heavy SQL disk locks.",
    anchor: { x: 530, y: 94 },
  },
  {
    pill: "4 · Stock Reserve",
    state: "Zero Oversell",
    tone: "db" as const,
    latency: "ACID Lock ✓",
    latencyTone: "db" as const,
    note: "Isolate Inventory & Orders in a sharded SQL (Structured Query Language) database. On checkout, execute an atomic conditional update (WHERE qty >= 1) and record a 10-minute reservation before calling the bank.",
    anchor: { x: 530, y: 170 },
  },
  {
    pill: "5 · Pay + Idempotency",
    state: "Charge 1× Only",
    tone: "ok" as const,
    latency: "1× Safe ✓",
    latencyTone: "server" as const,
    note: "Every checkout generates a unique idempotency_key (e.g. order_4821) sent to the Payment Service / Stripe. If a shaky network retries 3 times, the payment gateway returns the exact same receipt — zero double-charges!",
    anchor: { x: 530, y: 254 },
  },
  {
    pill: "6 · Async Fulfill",
    state: "Kafka Decoupled",
    tone: "ok" as const,
    latency: "Fast Reply ✓",
    latencyTone: "server" as const,
    note: "Once payment succeeds, write OrderConfirmed via the Transactional Outbox to Kafka. Email receipts, warehouse shipping labels, and recommendations run asynchronously so checkout responds in < 300 ms!",
    anchor: { x: 530, y: 254 },
  },
];

export function ShopArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasSearch = idx >= 1;
  const hasRedisCart = idx >= 2;
  const hasStockSql = idx >= 3;
  const hasPay = idx >= 4;
  const hasKafka = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the E-Commerce architecture step by step: offload search to Elasticsearch, move carts to Redis, lock inventory atomically in SQL, guard payments with idempotency keys, and decouple fulfillment with Kafka.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>E-Commerce Architecture Evolution</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="E-Commerce architecture connecting Shopper and API Gateway to Store Services, Elasticsearch, Redis Cart, SQL Inventory, Payment Idempotency, and Kafka Fulfillment">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 142 134 L 194 134" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path d="M 326 92 L 368 92 L 368 46 L 404 46" stroke={hasSearch ? "#b7852b" : "#d6cfc4"} strokeWidth={hasSearch ? "2.3" : "1.4"} fill="none" />
              <path d="M 326 116 L 404 116" stroke={hasRedisCart ? "#7b2541" : "#d6cfc4"} strokeWidth={hasRedisCart ? "2.3" : "1.4"} fill="none" />
              <path d="M 326 146 L 368 146 L 368 174 L 404 174" stroke={idx === 0 || hasStockSql ? "#4f3285" : "#d6cfc4"} strokeWidth={idx === 0 || hasStockSql ? "2.3" : "1.4"} fill="none" />
              <path d="M 326 170 L 356 170 L 356 234 L 404 234" stroke={hasPay ? "#244019" : "#d6cfc4"} strokeWidth={hasPay ? "2.3" : "1.4"} strokeDasharray={hasKafka ? undefined : "4 3"} fill="none" />

              {/* Animated packets */}
              <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" path="M 142 134 L 194 134" />
              </circle>
              {hasSearch && (
                <circle r="4.1" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 326 92 L 368 92 L 368 46 L 404 46" />
                </circle>
              )}
              {hasRedisCart && (
                <circle r="4.1" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 326 116 L 404 116" />
                </circle>
              )}
              {(idx === 0 || hasStockSql) && (
                <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 326 146 L 368 146 L 368 174 L 404 174" />
                </circle>
              )}
              {hasPay && (
                <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 326 170 L 356 170 L 356 234 L 404 234" />
                </circle>
              )}

              {/* Left: Shopper / API Gateway */}
              <rect x="18" y="62" width="124" height="144" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/shop/shopping-cart.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">API Gateway</text>
              <rect x="28" y="162" width="104" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="80" y="181" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f473f">Browse + Buy</text>

              {/* Center: Store Services */}
              <rect x="194" y="62" width="132" height="144" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">Core Services</text>
              <rect x="206" y="162" width="108" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
              <text x="260" y="181" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">{step.latency}</text>

              {/* Right Lane 1: Elasticsearch + CDN */}
              <g opacity={hasSearch ? 1 : 0.34}>
                <rect x="404" y="16" width="258" height="54" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth={idx === 1 ? "2.3" : "1.5"} />
                <text x="420" y="38" fontSize="11" fontWeight="800" fill="#6b4910">Elasticsearch + CDN (Browse)</text>
                <text x="420" y="55" fontSize="9" fontWeight="700" fill="#4f473f">30K QPS search, facets &amp; product photos</text>
              </g>

              {/* Right Lane 2: Redis Cart */}
              <g opacity={hasRedisCart ? 1 : 0.34}>
                <rect x="404" y="80" width="258" height="54" rx="13" fill="#fde9ef" stroke="#7b2541" strokeWidth={idx === 2 ? "2.3" : "1.5"} />
                <text x="420" y="102" fontSize="11" fontWeight="800" fill="#7b2541">Redis Cart &amp; Hot SKU Cache</text>
                <text x="420" y="119" fontSize="9" fontWeight="700" fill="#4f473f">Fast cart state (~5 ms) · 30-day TTL</text>
              </g>

              {/* Right Lane 3: SQL Inventory + Orders */}
              <rect x="404" y="144" width="258" height="54" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 0 || idx === 3 ? "2.3" : "1.5"} />
              <text x="420" y="166" fontSize="11" fontWeight="800" fill="#4f3285">
                {hasStockSql ? "SQL Inventory & Orders (ACID)" : "Single Primary SQL Database"}
              </text>
              <text x="420" y="183" fontSize="9" fontWeight="700" fill="#4f473f">
                {hasStockSql ? "Atomic WHERE qty >= 1 + 10m Reserve" : "Catalog + Cart + Orders all mixed"}
              </text>

              {/* Right Lane 4: Payment Idempotency + Kafka Fulfillment */}
              <g opacity={hasPay ? 1 : 0.34}>
                <rect x="404" y="208" width="258" height="50" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth={idx === 4 || idx === 5 ? "2.3" : "1.5"} />
                <text x="420" y="229" fontSize="10.8" fontWeight="800" fill="#244019">
                  {hasKafka ? "Payment (1× Key) → Kafka Fulfill" : "Payment PSP (Idempotency Key)"}
                </text>
                <text x="420" y="245" fontSize="8.9" fontWeight="700" fill="#4f473f">
                  {hasKafka ? "Outbox event → Email, Warehouse & Tracking" : "Retries return same receipt · zero double-charge"}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Search Index</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Cart</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />SQL Inventory</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Payment + Kafka</span>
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
 * 5. STEP 5 — 4 KEY E-COMMERCE TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Reserve: Cart vs Pay",
    state: "Reserve on Checkout",
    tone: "info" as const,
    title: "1/4 · Reserve on Cart vs Pay",
    sub: "Stop hoarding while preventing oversells",
    points: [
      "Reserve on Add-to-Cart: bots hoard all stock for free",
      "Reserve on Checkout (10m TTL): best balance ✓",
      "Auto-release expired holds if payment never finishes",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Never lock inventory when a shopper merely clicks Add to Cart — 70% of carts are abandoned and bots can lock out real buyers! Instead, reserve inventory for 10 minutes when Checkout starts, and auto-release if unpaid.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · SQL vs NoSQL Catalog",
    state: "Polyglot Split",
    tone: "db" as const,
    title: "2/4 · SQL vs NoSQL Catalog",
    sub: "Use each database where it shines",
    points: [
      "NoSQL Document DB: flexible attributes (shoe size, RAM)",
      "SQL ACID DB: exact inventory counts, orders & ledger",
      "Elasticsearch: fast full-text search & price facets",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Shoes have sizes and colors while laptops have CPU and RAM — a NoSQL (Non-Relational Database) document store handles varied catalog schemas cleanly, while SQL (Structured Query Language) ACID transactions protect inventory and orders.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Double-Charge Guard",
    state: "Idempotency Key",
    tone: "ok" as const,
    title: "3/4 · Double-Charge Guard",
    sub: "Safe retries on shaky mobile networks",
    points: [
      "Client sends unique idempotency_key per checkout",
      "Store key + payment result in DB & pass to Stripe",
      "Duplicate tap returns cached receipt — never 2× charge",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "If a shopper taps Pay Now twice or a timeout triggers an automatic retry, the Idempotency Key (e.g. checkout_uuid) guarantees the Payment Service executes the charge at most once and replays the original confirmation.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Flash Sale Queue",
    state: "Shield SQL Row",
    tone: "warn" as const,
    title: "4/4 · Flash Sale Queue",
    sub: "Tame 50,000 buyers on 1 hot SKU",
    points: [
      "Virtual waiting room + token bucket throttles burst",
      "Redis atomic Lua DECR filters losers in < 1 ms",
      "Only winning orders enter SQL checkout pipeline",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "When 50,000 buyers chase 1,000 sneakers simultaneously, put a Virtual Waiting Room + Redis atomic counter in front of checkout. 49,000 requests get a clean Sold Out in RAM while SQL only processes the 1,000 winners!",
    anchor: { x: 505, y: 256 },
  },
];

export function ShopTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 follow-up trade-offs interviewers probe in every E-Commerce design: Reserve on Cart vs Pay, SQL vs NoSQL Catalog, Double-Charge Idempotency, and Flash Sale Queuing.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core E-Commerce Design Trade-Offs</span>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Reserve on Cart versus Pay, SQL versus NoSQL Catalog, Double-Charge Guard, and Flash Sale Queue">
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
 * 6. STEP 6 — CHOOSE THE RIGHT E-COMMERCE PROFILE (moments: 4)
 * ========================================================================== */

const SHOP_CHOOSE_CASES = [
  {
    id: "flash",
    title: "1 · Flash Sale Drop",
    signal: "Limited sneakers or concert merch — 50K buyers hit 1 SKU",
    winner: "flash" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Redis Gate + Queue",
    winnerTools: "Waiting Room · Redis DECR · Async SQL",
    why: "A Virtual Waiting Room + Redis Lua atomic counter absorbs 50,000+ requests/sec in RAM and admits only the 1,000 winners to SQL checkout — zero overselling and zero database meltdown.",
    switchLater: "Return normal everyday SKUs to standard atomic SQL conditional updates so you avoid managing warm Redis stock sync.",
    flashNote: "Winner! Filters 49K burst in RAM · 0 oversell",
    searchNote: "Great for browsing, cannot serialize hot writes",
    ledgerNote: "Direct SQL row lock melts at 50K/sec on 1 SKU",
  },
  {
    id: "catalog",
    title: "2 · Huge Catalog",
    signal: "50M+ products with wild attributes & complex search filters",
    winner: "search" as const,
    winnerTone: "client" as const,
    winnerLabel: "NoSQL + Elasticsearch",
    winnerTools: "Document DB · CDC · Elasticsearch + CDN",
    why: "Store flexible product schemas in a NoSQL Document DB, stream updates via CDC (Change Data Capture) to Elasticsearch for typo-tolerant faceted search, and serve photos from S3 + CDN.",
    switchLater: "Keep inventory counts and orders in SQL — never treat Elasticsearch as the source of truth for checkout stock.",
    flashNote: "Overkill for everyday catalog browsing",
    searchNote: "Winner! Sub-150 ms search across 50M SKUs",
    ledgerNote: "SQL LIKE queries crawl on 50M varied products",
  },
  {
    id: "marketplace",
    title: "3 · Global Marketplace",
    signal: "Multi-seller orders, split payouts & regional warehouses",
    winner: "ledger" as const,
    winnerTone: "db" as const,
    winnerLabel: "Sharded SQL + Saga",
    winnerTools: "ACID Ledger · Idempotency · Kafka Saga",
    why: "One customer cart can span 3 sellers and 2 warehouses. Use sharded SQL ACID ledgers + Idempotent Payment + a Kafka Saga orchestrator to split sub-orders and auto-refund if one seller cancels.",
    switchLater: "Add regional inventory pools per warehouse so shoppers see accurate local delivery dates and stock.",
    flashNote: "Add Redis gate only for top promo flash items",
    searchNote: "Handles discovery, not multi-seller payouts",
    ledgerNote: "Winner! Exact split payouts + compensating Saga",
  },
  {
    id: "digital",
    title: "4 · Digital Downloads",
    signal: "E-books, courses & game keys — infinite stock, instant delivery",
    winner: "ledger" as const,
    winnerTone: "server" as const,
    winnerLabel: "Idempotent Pay + CDN",
    winnerTools: "No Stock Lock · 1× Payment · Signed CDN URL",
    why: "Digital goods have unlimited supply, so you skip physical inventory locking completely! Focus on Idempotent Payment + instant entitlement write + time-limited signed CDN download URLs.",
    switchLater: "If you sell third-party license keys with a fixed pool, add a simple SQL key-claim queue table.",
    flashNote: "No physical scarcity — no waiting room needed",
    searchNote: "Pair with search, but payment entitlement is core",
    ledgerNote: "Winner! 1× charge + instant signed CDN unlock",
  },
] as const;

export function ShopChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SHOP_CHOOSE_CASES.length - 1);
  const c = SHOP_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "flash",
      label: "Redis Atomic Counter + Waiting Room",
      icon: "/icons/shop/inventory-box.jpg",
      y: 18,
      note: c.flashNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "flash",
    },
    {
      key: "search",
      label: "NoSQL Catalog + Elasticsearch + CDN",
      icon: "/icons/shop/shopping-cart.jpg",
      y: 74,
      note: c.searchNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "search",
    },
    {
      key: "ledger",
      label: "Sharded SQL + Idempotent Pay + Saga",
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
          Match 4 real-world E-Commerce scenarios to the winning storage, locking, and fulfillment pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {SHOP_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning E-Commerce architecture pattern for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires painted BEFORE nodes */}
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
    say: "Point at the E-Commerce Hub: Open with the 100:1 browse-to-buy split (30K browse QPS vs 300 orders/sec), then walk the 3 branches — Fast Browse (NoSQL + Elasticsearch + CDN), Safe Checkout (SQL Stock Reserve + Idempotent Payment + Kafka), and Flash Sale Shield (Waiting Room + Redis DECR).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Overselling",
    say: "Point at Branch 2 (Safe Checkout): Never reserve on Add-to-Cart! On Checkout, run an atomic conditional SQL update (UPDATE stock SET qty = qty - 1 WHERE sku = ? AND qty >= 1) plus a 10-minute reservation TTL (Time To Live) so stock never goes negative and abandoned checkouts auto-release.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q2 · Double Charge",
    say: "Point above Branch 2 wire: Attach a unique client-generated Idempotency Key (e.g. order_4821) to every checkout and pass it to the Payment PSP (Stripe/Adyen). Retries from double-taps or timeouts return the exact cached receipt — guaranteed at-most-once charge!",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q3 · Search Speed",
    say: "Point at Branch 1 (Browse & Search): Store flexible product attributes in NoSQL, stream changes via CDC (Change Data Capture) into Elasticsearch for sub-150 ms full-text and faceted search, and serve hot product pages + images from Redis and CDN.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q4 · Flash Sale",
    say: "Point at Branch 3 (Flash Sale Shield): When 50,000 buyers chase 1,000 units of one hot SKU, a single SQL row lock melts. Place a Virtual Waiting Room + Redis Lua DECR counter in front so 49,000 get Sold Out in RAM and only 1,000 winners hit SQL checkout!",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you prevent two shoppers from buying the last item?",
    a: "Reserve on checkout (not cart) with an atomic SQL conditional update (WHERE qty >= 1) and a 10-minute reservation TTL that auto-releases unpaid holds.",
  },
  {
    tab: 2,
    q: "Q2 · How do you stop a user from being double-charged on retry?",
    a: "Send a unique Idempotency Key per order to the Payment Service & PSP; duplicate retries look up the key and return the original receipt.",
  },
  {
    tab: 3,
    q: "Q3 · How do you keep search under 150 ms across 50M products?",
    a: "Keep flexible catalog docs in NoSQL, sync via CDC to Elasticsearch for inverted-index search & facets, and cache hot pages/photos in Redis + CDN.",
  },
  {
    tab: 4,
    q: "Q4 · What happens during a flash sale when 50K users hit 1 SKU?",
    a: "Use a Virtual Waiting Room + Redis atomic Lua DECR counter to reject losers in < 1 ms RAM and stream only the 1,000 winning orders to SQL.",
  },
] as const;

const PITCH_30S =
  "An E-Commerce platform has a 100:1 browse-to-buy ratio — around 30,000 browse QPS (Queries Per Second) vs 300 orders/sec — so I split it into two independent paths. For Browse, flexible product metadata lives in a NoSQL document store synced via CDC (Change Data Capture) to Elasticsearch for sub-150 ms faceted search, backed by Redis and a CDN (Content Delivery Network) for hot pages and photos. For Buy, Shopping Carts sit in fast Redis, while Checkout reserves stock on pay (not cart) using an atomic SQL (Structured Query Language) conditional update (WHERE qty >= 1) with a 10-minute TTL (Time To Live) so we never oversell. Every payment carries an Idempotency Key to guarantee zero double-charges, confirmed orders publish via Outbox to Kafka for async shipping and emails, and flash-sale hot SKUs use a Waiting Room + Redis Lua DECR gate so SQL never melts.";

const MEMORY_PILLS = [
  "100:1 Split: 30K Browse vs 300 Orders/s",
  "Browse = NoSQL + Elasticsearch + CDN",
  "Cart = Redis · Stock & Orders = SQL ACID",
  "Reserve on Checkout (10m TTL) · Not Cart",
  "Idempotency Key = Zero Double-Charges",
  "Flash Sale = Waiting Room + Redis DECR",
];

export function ShopInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showBrowse = idx === 0 || idx === 3;
  const showCheckout = idx === 0 || idx === 1 || idx === 2;
  const showFlash = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch E-Commerce whiteboard: connect the core store to Fast Browse (NoSQL + Elasticsearch + CDN), Safe Checkout (SQL Reserve + Idempotency + Kafka), and Flash Sale Shield (Waiting Room + Redis DECR).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting E-Commerce Hub to Fast Browse, Safe Checkout with Idempotency, and Flash Sale Shield">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: E-Commerce Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/shop/shopping-cart.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">E-Commerce</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">30K Read · 300 Buy/s</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showBrowse ? "#1e3568" : "#d6cfc4"} strokeWidth={showBrowse ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showCheckout ? "#244019" : "#d6cfc4"} strokeWidth={showCheckout ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showFlash ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showFlash ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showBrowse && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showCheckout && idx !== 2 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showFlash && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q2 Double-Charge Idempotency badge on Branch 2 wire (anchor sits ABOVE pill at y=112) */}
          {idx === 2 && (
            <g>
              <rect x="194" y="120" width="144" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                Idempotency Key (1×)
              </text>
            </g>
          )}

          {/* Branch 1: Browse & Search */}
          <g opacity={showBrowse ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 3 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/shop/shopping-cart.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Browse &amp; Search</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">NoSQL + Elasticsearch + Redis + CDN</text>
          </g>

          {/* Branch 2: Safe Checkout */}
          <g opacity={showCheckout ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 1 || idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/shop/inventory-box.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Safe Checkout &amp; Pay</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">SQL Reserve (10m) · 1× Pay · Kafka</text>
          </g>

          {/* Branch 3: Flash Sale Shield */}
          <g opacity={showFlash ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Flash Sale Shield</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">Waiting Room + Redis Lua DECR Gate</text>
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
          <small>Step 1 · Split Browse vs Buy</small>
          <span>100:1 read/write split: NoSQL + Elasticsearch + CDN for search; Redis for carts.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Protect Stock &amp; Money</small>
          <span>Atomic SQL WHERE qty &gt;= 1 + 10m reserve TTL + Idempotency Key + Kafka Outbox.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Survive Flash Sales</small>
          <span>Shield single hot SKUs with a Waiting Room + Redis Lua DECR before SQL checkout.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I separate high-read Catalog &amp; Search (NoSQL + Elasticsearch + CDN) from strict Checkout (SQL atomic stock reserve with a 10-minute TTL, Idempotent Payment, and Kafka fulfillment), and put a Redis DECR gate in front of flash-sale SKUs.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will store products, carts, and orders in one SQL table, lock inventory on Add to Cart, and just retry payment calls if they time out.&rdquo;
        </div>
      </div>
    </div>
  );
}
