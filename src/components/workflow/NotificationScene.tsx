"use client";

/*
 * Bespoke white-stage visual scenes for Design a Notification System:
 *   0. NotificationIntroScene     (Step 1, moments: 4) — Interactive beginner end-user story: alerts.app panel + Phone Lock-Screen
 *   1. NotificationPillarsScene   (Step 2, moments: 2) — Ingest & Fan-Out vs Multi-Channel Delivery + At a glance 4-pointer card + animated mini overview SVG
 *   2. NotificationSizingScene    (Step 3, moments: 6) — Scope, 10M/day Volume, Push / SMS / Email, User Prefs, Rate Limits, Idempotency
 *   3. NotificationArchScene      (Step 5, moments: 6) — Basic, Separate Queues, Dedup & Limit, Retries & DLQ, Templates, Delivery Receipts
 *   4. NotificationTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: At-Least-Once, Priority Lanes, Quiet Hours, Channel Fallback
 *   5. NotificationChooseScene    (Step 7, moments: 4) — OTP / Security, Order Shipped, Flash Sale Blast, Daily Digest
 *   6. NotificationInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./NotificationScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A NOTIFICATION SYSTEM? (Event Trigger Card ↔ Live Bridge ↔ Lock Screen)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Pick Event", "3 · Right Alert", "4 · Tap & Act"] as const;

type IntroChannel = "Push" | "SMS" | "Email";

const INTRO_CHANNELS: { id: IntroChannel; icon: string; speed: string }[] = [
  { id: "Push", icon: "🔔", speed: "Instant banner" },
  { id: "SMS", icon: "💬", speed: "Text message" },
  { id: "Email", icon: "✉️", speed: "Inbox digest" },
];

const INTRO_EVENTS = [
  {
    id: "order",
    label: "Order Shipped",
    icon: "📦",
    app: "ShopApp",
    tone: "server" as const,
    defaultChannel: "Push" as IntroChannel,
    urgency: "Helpful",
    bannerTitle: "Package arrives today at 5 pm",
    bannerSub: "Out for delivery · Tap to track",
    openedDetail: "Live delivery map opened right to your front-door tracker.",
  },
  {
    id: "battery",
    label: "Low Battery",
    icon: "🔋",
    app: "PhoneOS",
    tone: "bad" as const,
    defaultChannel: "Push" as IntroChannel,
    urgency: "Urgent",
    bannerTitle: "Battery at 10% — plug in soon",
    bannerSub: "Tap to switch on Low Power Mode",
    openedDetail: "Low Power Mode turned ON to stretch your remaining battery.",
  },
  {
    id: "news",
    label: "Breaking News",
    icon: "📰",
    app: "DailyNews",
    tone: "warn" as const,
    defaultChannel: "Email" as IntroChannel,
    urgency: "Update",
    bannerTitle: "City marathon road closures today",
    bannerSub: "Morning briefing · Tap to read",
    openedDetail: "Full headline story opened right at the route map.",
  },
  {
    id: "friend",
    label: "Friend Message",
    icon: "💬",
    app: "ChatApp",
    tone: "client" as const,
    defaultChannel: "SMS" as IntroChannel,
    urgency: "Personal",
    bannerTitle: "Maya: Coffee at 5? Saving you a seat!",
    bannerSub: "Tap to reply right away",
    openedDetail: "Chat thread with Maya opened with your reply box ready.",
  },
] as const;

export function NotificationIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [eventIdx, setEventIdx] = useState(0);
  const [channel, setChannel] = useState<IntroChannel>(INTRO_EVENTS[0].defaultChannel);
  const [dnd, setDnd] = useState(false);
  const [sendTick, setSendTick] = useState(0);
  const [unreadCleared, setUnreadCleared] = useState(false);
  const [override, setOverride] = useState<{ at: number; picked?: boolean; sent?: boolean; tapped?: boolean } | null>(null);

  const cur = override && override.at === step ? override : null;
  const isPicked = cur?.picked ?? step >= 1;
  const isSent = cur?.sent ?? step >= 2;
  const isTapped = cur?.tapped ?? step >= 3;

  const activeEvent = INTRO_EVENTS[eventIdx];
  const focusPhone = step === 0 || step === 2;

  const unreadCount = unreadCleared
    ? 0
    : step === 0 && !isSent
      ? 3
      : isTapped
        ? 0
        : isSent
          ? 1
          : 0;

  const pickEvent = (i: number) => {
    setEventIdx(i);
    setChannel(INTRO_EVENTS[i].defaultChannel);
    setUnreadCleared(false);
    setSendTick((n) => n + 1);
    setOverride({ at: step, picked: true, sent: step >= 2, tapped: false });
    if (step === 0) onPick?.(1);
  };

  const pickChannel = (ch: IntroChannel) => {
    setChannel(ch);
    setUnreadCleared(false);
    setSendTick((n) => n + 1);
    if (step === 0) onPick?.(1);
  };

  const handleSendAlert = () => {
    setUnreadCleared(false);
    setSendTick((n) => n + 1);
    setOverride({ at: step, picked: true, sent: true, tapped: false });
    if (step < 2) onPick?.(2);
  };

  const handleToggleDnd = () => {
    setDnd((prev) => !prev);
    setSendTick((n) => n + 1);
  };

  const handleBannerTap = () => {
    if (!isSent || dnd) return;
    setUnreadCleared(true);
    setOverride({ at: step, picked: true, sent: true, tapped: true });
    onPick?.(3);
  };

  const bridgeTone =
    step === 0 && !isSent
      ? "pain"
      : isSent && dnd
        ? "ping"
        : isSent
          ? "ok"
          : "ping";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how everyday apps turn <b>real-world events</b> into clean <b>phone alerts</b> — pick an event, choose <b>Push / SMS / Email</b>, toggle <b>Do Not Disturb</b>, and tap the lock-screen banner!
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

        <div className={s.introFlowGrid}>
          {/* LEFT: EVENT TRIGGER APP CARD */}
          <div
            className={s.triggerCard}
            data-focus={!focusPhone}
            data-point-now={!focusPhone ? "" : undefined}
            data-point-under={!focusPhone ? "" : undefined}
            onClick={() => onPick?.(step === 3 ? 3 : 1)}
          >
            <div className={s.triggerHeader}>
              <div className={s.triggerBrand}>
                <img src="/icons/notifications/bell-alert.jpg" alt="Event Trigger app icon" />
                <div>
                  <b>Event Trigger App</b>
                  <span>Pick what happened &amp; how to send it</span>
                </div>
              </div>
              <span
                className={s.rolePill}
                data-tone={
                  step === 0 && !isSent
                    ? "bad"
                    : isTapped
                      ? "online"
                      : isSent && dnd
                        ? "ping"
                        : isSent
                          ? "online"
                          : "ping"
                }
              >
                {step === 0 && !isSent
                  ? "Noisy"
                  : isTapped
                    ? "Opened ✓"
                    : isSent && dnd
                      ? "Held · DND"
                      : isSent
                        ? `${channel} sent`
                        : "Pick event"}
              </span>
            </div>

            <div className={s.triggerBody}>
              <div className={s.eventGrid} role="group" aria-label="Triggerable app events">
                {INTRO_EVENTS.map((ev, i) => (
                  <button
                    key={ev.id}
                    type="button"
                    className={s.eventTile}
                    data-tone={ev.tone}
                    aria-pressed={eventIdx === i}
                    onClick={(e) => {
                      e.stopPropagation();
                      pickEvent(i);
                    }}
                  >
                    <span className={s.eventTileTop}>
                      <span className={s.eventEmoji} aria-hidden="true">{ev.icon}</span>
                      <span className={s.eventUrgency}>{ev.urgency}</span>
                    </span>
                    <b>{ev.label}</b>
                    <small>{ev.app}</small>
                  </button>
                ))}
              </div>

              <div className={s.channelRow}>
                <span className={s.channelLabel}>Channel:</span>
                <div className={s.channelPills} role="group" aria-label="Delivery channel">
                  {INTRO_CHANNELS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={s.channelPill}
                      aria-pressed={channel === ch.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickChannel(ch.id);
                      }}
                    >
                      <span aria-hidden="true">{ch.icon}</span>
                      <span>{ch.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={s.sendRow}>
                <button
                  type="button"
                  className={s.sendBtn}
                  data-hot={step === 0 || (step === 1 && !isSent)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSendAlert();
                  }}
                >
                  {step === 0 && !isSent
                    ? "Fix & Send Alert →"
                    : isSent
                      ? `Send ${channel} Again →`
                      : `Send via ${channel} →`}
                </button>
                <span className={s.channelTag}>
                  Mode: <b>{dnd ? "Quiet (DND)" : channel}</b>
                </span>
              </div>

              <div className={s.resultBox} data-empty={step === 0 && !isSent} data-muted={isSent && dnd}>
                {step === 0 && !isSent ? (
                  <span className={s.painInline}>
                    ⚠ Promos flood the phone while urgent alerts get buried — tap any event or <b>Fix &amp; Send Alert →</b>!
                  </span>
                ) : isSent ? (
                  <>
                    <div className={s.resultTop}>
                      <span className={s.resultShort}>
                        {dnd
                          ? `${activeEvent.label} held quietly · DND is ON`
                          : `${activeEvent.icon} ${activeEvent.label} delivered via ${channel}`}
                      </span>
                    </div>
                    <div className={s.resultStats}>
                      <span className={s.statChip} data-tone={dnd ? "warn" : "ok"} data-hot={step === 3}>
                        {dnd
                          ? "🌙 Held silently · 0 buzz"
                          : step === 3 || isTapped
                            ? "✓ Delivered in 2s · Opened"
                            : `✓ Delivered in 2s`}
                      </span>
                      <span className={s.statChip}>{activeEvent.app}</span>
                    </div>
                  </>
                ) : (
                  <div className={s.resultStats}>
                    <span className={s.statChip} data-tone="ok">
                      Picked: {activeEvent.label}
                    </span>
                    <span className={s.statChip}>
                      {dnd ? "DND ON → will hold quietly" : `Ready via ${channel}`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE: LIVE DELIVERY BRIDGE */}
          <div className={s.deliveryBridge} aria-hidden="true">
            <span className={s.bridgePill} data-tone={bridgeTone}>
              {step === 0 && !isSent
                ? "Flood"
                : isSent && dnd
                  ? "Held 🌙"
                  : isSent
                    ? `${channel} →`
                    : "Ready"}
            </span>
            <svg width="52" height="28" viewBox="0 0 52 28">
              <path
                d="M 4 14 L 48 14"
                stroke={
                  step === 0 && !isSent
                    ? "#c96f62"
                    : isSent && dnd
                      ? "#b7852b"
                      : isSent
                        ? "#244019"
                        : "#1e3568"
                }
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {isSent && !dnd && (
                <circle r="4" fill="#244019" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.25s" repeatCount="indefinite" path="M 4 14 L 48 14" />
                </circle>
              )}
              {!isSent && step >= 1 && (
                <circle r="3.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1">
                  <animateMotion dur="1.9s" repeatCount="indefinite" path="M 4 14 L 30 14" />
                </circle>
              )}
              {isSent && dnd && (
                <g transform="translate(26, 14)">
                  <circle r="6" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="0" y="3" textAnchor="middle" fontSize="8" fontWeight="900" fill="#6b4910">
                    ✕
                  </text>
                </g>
              )}
            </svg>
            <span className={s.bridgePill}>
              {step === 0 && !isSent
                ? "Buried"
                : isTapped
                  ? "Opened"
                  : isSent && dnd
                    ? "Silent"
                    : isSent
                      ? "2s live"
                      : channel}
            </span>
          </div>

          {/* RIGHT: REALISTIC SMARTPHONE LOCK SCREEN */}
          <div
            className={s.phoneDevice}
            data-focus={focusPhone}
            data-point-now={focusPhone ? "" : undefined}
            data-point-under={focusPhone ? "" : undefined}
            onClick={() => onPick?.(isSent ? 3 : 0)}
          >
            <div className={s.phoneIsland} aria-hidden="true" />
            <div className={s.lockScreen}>
              <div className={s.phoneStatusBar}>
                <span className={s.statusTime}>🔒 9:41</span>
                <div className={s.phoneToggles}>
                  <button
                    type="button"
                    className={s.unreadPill}
                    data-zero={unreadCount === 0}
                    title="Click to clear or restore unread badge"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUnreadCleared((prev) => !prev);
                    }}
                  >
                    <span className={s.unreadDot} aria-hidden="true" />
                    <span>{unreadCount} unread</span>
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={dnd}
                    className={s.dndPill}
                    data-on={dnd}
                    title="Toggle Do Not Disturb"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleDnd();
                    }}
                  >
                    <span aria-hidden="true">🌙</span>
                    <span>{dnd ? "DND ON" : "DND"}</span>
                  </button>
                </div>
              </div>

              <div className={s.lockClock}>
                <b>9:41</b>
                <span>{dnd ? "Tuesday · Do Not Disturb ON" : "Tuesday · Lock Screen"}</span>
              </div>

              <div className={s.notifArea}>
                {!isSent && step === 0 ? (
                  <>
                    <div className={s.spamBanner}>
                      <small>ShopApp · 2m ago</small>
                      <b>🔥 MEGA SALE! Buy now before midnight!!</b>
                    </div>
                    <div className={s.spamBanner}>
                      <small>ShopApp · 1m ago</small>
                      <b>🔥 Reminder: 40% off still waiting!</b>
                    </div>
                    <div className={s.spamBanner} data-late="true">
                      <small>PhoneOS · 14m late</small>
                      <b>🔋 Battery at 5% — buried under spam</b>
                    </div>
                    <span className={s.painBadge}>⚠ Urgent alert buried in promo clutter</span>
                  </>
                ) : !isSent ? (
                  <div className={s.quietCard}>
                    <b>Lock screen is calm</b>
                    <span>
                      Press <b>Send via {channel} →</b> or <b>Next</b> to deliver <b>{activeEvent.label}</b>.
                    </span>
                  </div>
                ) : dnd ? (
                  <>
                    <div className={s.mutedBanner} role="status">
                      <small>🌙 Do Not Disturb · Active</small>
                      <b>Held quietly: {activeEvent.label}</b>
                      <span>No buzz, no lock-screen clutter. Tap <b>🌙 DND ON</b> above to let banners slide in!</span>
                    </div>
                    <span className={s.solvedBadge}>✓ Quiet hours respected</span>
                  </>
                ) : (
                  <>
                    <button
                      key={`${activeEvent.id}-${channel}-${sendTick}`}
                      type="button"
                      className={s.slideBanner}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBannerTap();
                      }}
                    >
                      <span className={s.appIconBadge} data-tone={activeEvent.tone} aria-hidden="true">
                        {activeEvent.icon}
                      </span>
                      <span className={s.bannerContent}>
                        <span className={s.notifBannerTop}>
                          <small>
                            {activeEvent.app} · {channel}
                          </small>
                          <small>now</small>
                        </span>
                        <b>{activeEvent.bannerTitle}</b>
                        <span className={s.notifBannerSub}>{activeEvent.bannerSub}</span>
                      </span>
                    </button>

                    {!isTapped ? (
                      <span className={s.solvedBadge}>✓ Right channel, right time — tap banner!</span>
                    ) : (
                      <div className={s.openedCard} role="status">
                        <span className={s.openedHead}>✓ Opened straight to {activeEvent.app}!</span>
                        <span className={s.openedUrl}>{activeEvent.openedDetail}</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className={s.phoneHomeBar} aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Timely alerts</span>
              <span className={s.introBenefitPill}>Right channel</span>
              <span className={s.introBenefitPill}>Quiet hours</span>
              <span className={s.introBenefitPill}>One-tap open</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>WhatsApp</span>
              <span className={s.introAppPill}>Uber</span>
              <span className={s.introAppPill}>Amazon</span>
              <span className={s.introAppPill}>Banking Apps</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full end-user story! Ready to see how engineers build it?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 1 — TWO CORE PILLARS: INGEST & FAN-OUT vs MULTI-CHANNEL DELIVERY (moments: 2)
 * ========================================================================== */

const NOTIF_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Ingest & Fan-Out",
    icon: "/icons/notifications/bell-alert.jpg",
    badge: "POST /notify",
    meta: "Accept events from Auth, Orders, or Marketing, check preferences & duplicates, and enqueue in ~5 ms",
    heading: "Ingest & Fan-Out — At a glance",
    tag: "10M/day · 10K+/sec Burst",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like dropping a parcel at the post office counter: you get an instant stamped receipt while sorting trucks handle delivery behind the scenes.",
      },
      {
        label: "What happens",
        text: "Caller sends HTTP (Hypertext Transfer Protocol) POST /notify with an idempotency_key; Notification API (Application Programming Interface) validates payload, checks Redis opt-out prefs, and pushes to priority queues.",
      },
      {
        label: "Traffic & bursts",
        text: "~10 million messages/day averages ~115/sec, but a flash sale or breaking alert spikes to 10,000+/sec — queues absorb the burst smoothly.",
      },
      {
        label: "Core guarantee",
        text: "Callers like Checkout or Login get HTTP 202 Accepted in ~5 ms (milliseconds) and never stall even if an external SMS (Short Message Service) vendor is slow.",
      },
    ],
    pro: "Decoupling ingestion from delivery keeps checkout fast and lets you retry failed sends without asking upstream services to wait.",
    con: "Without Redis idempotency checks at ingestion, network retries from callers will send duplicate OTPs (One-Time Passwords) or double-charge SMS fees.",
  },
  {
    id: "server" as const,
    title: "2 · Multi-Channel Delivery",
    icon: "/icons/notifications/megaphone-fanout.jpg",
    badge: "Push · SMS · Email",
    meta: "Isolated channel workers render templates, enforce quotas, and deliver via APNs, FCM, Twilio, or SendGrid",
    heading: "Multi-Channel Delivery — At a glance",
    tag: "Isolated Workers · Retries",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Separate couriers for express airmail, local bike, and bulk mail — a traffic jam on the bulk mail truck never slows down an express passport.",
      },
      {
        label: "What happens",
        text: "Dedicated workers pull from separate Push, SMS (Short Message Service), and Email queues, render localized templates, and call APNs (Apple Push Notification Service), FCM (Firebase Cloud Messaging), Twilio, or SendGrid.",
      },
      {
        label: "Cost & speed mix",
        text: "Push is free and sub-second (~60% of volume), Email is cheap and batchable (~30%), while SMS costs ~$0.01–$0.05/message (~10%) so it needs strict quotas.",
      },
      {
        label: "Failure recovery",
        text: "Transient 5xx/429 errors use exponential backoff with jitter; permanently bad payloads move to a DLQ (Dead Letter Queue) for inspection and replay.",
      },
    ],
    pro: "Per-channel queue isolation guarantees a slow email provider or huge marketing blast can never delay a 3-second security OTP.",
    con: "Third-party providers throttle hard and drop connections — you need Token Bucket pacing, provider failover, and webhook receipt tracking.",
  },
] as const;

export function NotificationPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), NOTIF_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = NOTIF_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Notification System into two decoupled halves: ultra-fast Ingest &amp; Fan-Out (POST /notify → queues) and isolated Multi-Channel Delivery (Push, SMS, and Email workers with retries).
        </span>
      </div>

      <div className={s.grid2}>
        {NOTIF_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Ingest and fan-out flow: Auth or Order service posts to Notification API, which checks dedup and user preferences, enqueues into priority queues, and returns HTTP 202 Accepted">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 546 59 L 584 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 358 59 L 414 59" />
              </circle>

              {/* Caller */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">POST /notify</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Auth · Orders · Promo</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">idempotency_key</text>

              {/* Notification API */}
              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Notification API</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Dedup + User Prefs</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Rate Limit Check ✓</text>

              {/* Priority Queues */}
              <rect x="414" y="22" width="132" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="480" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Priority Queues</text>
              <text x="480" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">P0 OTP · P1 · P2</text>
              <text x="480" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Absorbs 10K+/s</text>

              {/* Result pill */}
              <rect x="584" y="26" width="84" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">202 OK</text>
              <text x="626" y="71" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">~5 ms async</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Multi-channel delivery flow: Channel Queues feed isolated Workers that render templates and deliver to Mobile Push, SMS, and Email providers">
              {/* Wires painted BEFORE nodes */}
              <path d="M 148 59 L 204 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 352 36 L 414 24" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 352 59 L 414 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 352 82 L 414 94" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.1s" path="M 148 59 L 204 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.3s" path="M 352 36 L 414 24" />
              </circle>
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.7s" path="M 352 59 L 414 59" />
              </circle>
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.0s" path="M 352 82 L 414 94" />
              </circle>

              {/* Queues */}
              <rect x="14" y="22" width="134" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="81" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Channel Queues</text>
              <text x="81" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Push · SMS · Email</text>
              <text x="81" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Isolated lanes</text>

              {/* Workers */}
              <rect x="204" y="22" width="148" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="278" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Channel Workers</text>
              <text x="278" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Templates + Retries</text>
              <text x="278" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">DLQ on poison pill</text>

              {/* Push */}
              <rect x="414" y="8" width="252" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="428" y="27" fontSize="9.8" fontWeight="800" fill="#244019">Mobile Push (APNs / FCM) · 60% · Free ✓</text>

              {/* SMS */}
              <rect x="414" y="44" width="252" height="30" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="428" y="63" fontSize="9.8" fontWeight="800" fill="#6b4910">SMS (Twilio / SNS) · 10% · OTP Priority</text>

              {/* Email */}
              <rect x="414" y="80" width="252" height="30" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="428" y="99" fontSize="9.8" fontWeight="800" fill="#1e3568">Email (SendGrid / SES) · 30% · Batchable</text>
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
 * 2. STEP 2 — BACK-OF-THE-ENVELOPE SIZING & GUARDRAILS (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Notification System interview by locking scope: Multi-channel delivery (Mobile Push, SMS, Email), user opt-outs & Quiet Hours, priority lanes so OTP (One-Time Password) arrives in < 3 seconds, at-least-once delivery, and strict duplicate/spam protection.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 10M/day Volume",
    state: "115/s → 10K+/s Burst",
    tone: "ok" as const,
    note: "10 million notifications/day averages only ~115 messages/sec (10M ÷ 86,400 s). That sounds tiny — until a flash sale or breaking-news blast fires 10,000+ messages/sec (~90× burst)! Size your message queues and workers for the burst, not the sleepy daily average.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Push / SMS / Email",
    state: "60% / 10% / 30% Mix",
    tone: "warn" as const,
    note: "Channel mix drives both latency and dollars: ~6M Mobile Push/day (free via APNs / FCM), ~3M Emails/day (~$0.0001 each via SES / SendGrid), and ~1M SMS/day (~$0.01–$0.05 each via Twilio — easily $10K–$50K/day!). Always protect SMS with strict budgets and dedup.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · User Prefs",
    state: "~4 GB Redis Cache",
    tone: "cache" as const,
    note: "Checking user opt-outs, quiet-hour timezones, and mobile device tokens on every notification would hammer a relational database during a 10K/sec burst. Cache hot user preferences in Redis RAM (Random Access Memory) (~4 GB for 10M active users) for ~1 ms checks!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Rate Limits",
    state: "User + Provider Caps",
    tone: "bad" as const,
    note: "Enforce two separate rate limits: (1) Per-user fatigue caps (e.g., max 3 promo pushes/day so users don't uninstall your app), and (2) Per-provider Token Bucket caps (e.g., 500 SMS/sec to Twilio) so you stay under vendor quotas — while letting P0 OTPs bypass promo caps!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Idempotency",
    state: "Zero Double Sends",
    tone: "db" as const,
    note: "Because networks retry timeouts, callers attach a unique idempotency_key (e.g., order_8842_shipped). Before enqueueing, the Notification API runs Redis SETNX (Set if Not Exists) with a 24-hour TTL (Time To Live) — duplicates return 200 OK immediately without double-sending!",
    anchor: { x: 340, y: 254 },
  },
];

export function NotificationSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : idx === 3 ? "cache" : idx === 4 ? "bad" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second Notification System interview math: 10M/day (~115/sec avg, 10K+/sec burst), Push/SMS/Email cost mix, ~4 GB Redis preference cache, dual rate limits, and Redis SETNX idempotency.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, Channel Mix &amp; Safety Guardrails</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Notification system capacity sizing bars, channel cost breakdown, user preferences cache, rate limits, and idempotency flow">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Multi-Channel Send", d: "Mobile Push (APNs/FCM), SMS, Email" },
                    { t: "2. User Prefs & Opt-Out", d: "Per-channel toggles + Quiet Hours (DND)" },
                    { t: "3. Priority Lanes", d: "P0 OTP & Security never wait behind promos" },
                    { t: "4. Templates & Receipts", d: "Localized copy + webhook delivery status" },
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
                    { t: "Fast Critical Path", d: "P0 OTP delivered in < 3 sec (p99)" },
                    { t: "At-Least-Once Delivery", d: "Retries + DLQ — never silently drop alerts" },
                    { t: "Burst Absorption", d: "Smoothly handle 10,000+ msg/sec spikes" },
                    { t: "Zero Spam / Duplicates", d: "Idempotency keys + user frequency caps" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 10M/DAY VOLUME & BURST */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Burst Asymmetry: 115/sec Average vs 10,000+/sec Flash Sale</text>

                  {/* Avg bar */}
                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#1e3568">Daily Average</text>
                  <rect x="190" y="66" width="440" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="190" y="66" width="32" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="232" y="84" fontSize="10.2" fontWeight="800" fill="#1e3568">~115 msg/sec (10M ÷ 86,400 sec)</text>

                  {/* Burst bar */}
                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#244019">Flash Sale Burst</text>
                  <rect x="190" y="118" width="440" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="410" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    10,000+ msg/sec (~90× peak spike!)
                  </text>

                  {/* Animated throughput dot along burst bar */}
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 200 132 L 620 132" />
                  </circle>

                  {/* Takeaway cards */}
                  <rect x="40" y="172" width="286" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Queue Buffer Rule</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Kafka / SQS absorbs 10K/s; workers drain steadily</text>

                  <rect x="344" y="172" width="296" height="60" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="358" y="194" fontSize="10.6" fontWeight="800" fill="#4f3285">Log Storage (~10 GB/day)</text>
                  <text x="358" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">10M msgs × ~1 KB metadata = ~3.6 TB/year</text>
                </>
              )}

              {/* STEP 3: PUSH / SMS / EMAIL MIX */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Channel Mix: Volume vs Dollar Cost (10M Messages / Day)</text>

                  {[
                    { ch: "Mobile Push (60%)", vol: "6M/day · APNs / FCM", w: 300, fill: "#e2f2d7", stroke: "#244019", cost: "Free · < 1s ✓" },
                    { ch: "Email (30%)", vol: "3M/day · SendGrid / SES", w: 185, fill: "#dfebf9", stroke: "#1e3568", cost: "~$300/day · Batch" },
                    { ch: "SMS (10%)", vol: "1M/day · Twilio / SNS", w: 110, fill: "#fce0dc", stroke: "#a8402f", cost: "$10K–$50K/day ⚠" },
                  ].map((row, ri) => {
                    const y = 66 + ri * 46;
                    return (
                      <g key={row.ch}>
                        <text x="40" y={y + 20} fontSize="10.2" fontWeight="800" fill="#2a2622">{row.ch}</text>
                        <rect x="176" y={y + 3} width={row.w} height="26" rx="8" fill={row.fill} stroke={row.stroke} strokeWidth="1.7" />
                        <text x={186} y={y + 20} fontSize="9.2" fontWeight="800" fill={row.stroke}>{row.vol}</text>
                        <text x={186 + row.w + 10} y={y + 20} fontSize="9.4" fontWeight="800" fill={row.stroke}>{row.cost}</text>
                      </g>
                    );
                  })}

                  <rect x="40" y="204" width="600" height="34" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="340" y="225" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    Interview Insight: SMS is only 10% of volume but 95%+ of your bill — reserve SMS for OTPs &amp; critical alerts!
                  </text>
                </>
              )}

              {/* STEP 4: USER PREFS CACHE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">User Preferences &amp; Device Tokens: ~4 GB Hot Redis Cache</text>

                  <text x="40" y="82" fontSize="10.4" fontWeight="800" fill="#4f3285">Source DB (SQL/NoSQL)</text>
                  <rect x="190" y="66" width="450" height="24" rx="8" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="415" y="82" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">All user opt-outs, timezones, iOS/Android push tokens</text>

                  <text x="40" y="124" fontSize="10.4" fontWeight="800" fill="#7b2541">Redis Prefs (~4 GB)</text>
                  <rect x="190" y="108" width="450" height="24" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="190" y="108" width="128" height="24" rx="8" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="254" y="124" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">~4 GB RAM</text>
                  <text x="330" y="124" fontSize="9.5" fontWeight="800" fill="#244019">← 95%+ hit rate in ~1 ms before enqueue!</text>

                  <rect x="40" y="156" width="290" height="74" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="179" fontSize="10.6" fontWeight="800" fill="#7b2541">What Lives in Cache?</text>
                  <text x="56" y="198" fontSize="9.2" fontWeight="700" fill="#4f473f">• opt_out: &#123; promo_sms: true &#125;</text>
                  <text x="56" y="215" fontSize="9.2" fontWeight="700" fill="#7b2541">• tz: &quot;America/New_York&quot; · quiet: 22–08</text>

                  <rect x="350" y="156" width="290" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="179" fontSize="10.6" fontWeight="800" fill="#244019">Write-Through Invalidation</text>
                  <text x="366" y="198" fontSize="9.2" fontWeight="700" fill="#4f473f">User clicks Unsubscribe → update DB</text>
                  <text x="366" y="215" fontSize="9.2" fontWeight="700" fill="#244019">&amp; evict Redis key immediately ✓</text>
                </>
              )}

              {/* STEP 5: RATE LIMITS */}
              {idx === 4 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 156 112 L 222 72" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <path d="M 156 140 L 222 180" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 456 72 L 516 112" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 456 180 L 516 140" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4.1" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 156 112 L 222 72" />
                  </circle>
                  <circle r="4.1" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.6s" path="M 156 140 L 222 180" />
                  </circle>

                  {/* Incoming traffic */}
                  <rect x="18" y="66" width="138" height="120" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="87" y="102" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Notification</text>
                  <text x="87" y="119" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Traffic</text>
                  <rect x="30" y="136" width="114" height="34" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="87" y="157" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">10K+/sec burst</text>

                  {/* Guard 1: User Fatigue Cap */}
                  <rect x="222" y="24" width="234" height="92" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="339" y="49" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">1 · Per-User Fatigue Cap</text>
                  <text x="339" y="69" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Max 3 promo pushes / user / day</text>
                  <rect x="244" y="80" width="190" height="24" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="339" y="96" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Redis sliding counter · stops spam</text>

                  {/* Guard 2: Provider Quota */}
                  <rect x="222" y="134" width="234" height="92" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="339" y="159" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">2 · Per-Provider Quota</text>
                  <text x="339" y="179" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Token Bucket: 500 SMS/sec (Twilio)</text>
                  <rect x="244" y="190" width="190" height="24" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="339" y="206" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Prevents HTTP 429 throttling ✓</text>

                  {/* Right: P0 Bypass */}
                  <rect x="516" y="66" width="146" height="120" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="589" y="100" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">P0 OTP</text>
                  <text x="589" y="117" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Bypass ✓</text>
                  <rect x="528" y="132" width="122" height="40" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="589" y="149" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">Security alerts skip</text>
                  <text x="589" y="163" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">promo fatigue caps</text>
                </>
              )}

              {/* STEP 6: IDEMPOTENCY */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 164 106 L 228 106" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 454 84 L 516 74" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 454 128 L 516 142" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 164 106 L 228 106" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 454 84 L 516 74" />
                  </circle>

                  {/* Caller Retry */}
                  <rect x="20" y="42" width="144" height="128" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="92" y="70" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Caller Retries</text>
                  <rect x="32" y="84" width="120" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="92" y="100" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">key: ord_8842</text>
                  <rect x="32" y="116" width="120" height="24" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="92" y="132" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">retry: ord_8842</text>

                  {/* Redis SETNX */}
                  <rect x="228" y="34" width="226" height="144" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="341" y="64" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Redis Idempotency</text>
                  <text x="341" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">SETNX key 1 EX 86400</text>
                  <rect x="248" y="98" width="186" height="30" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="341" y="117" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">Atomic check in ~1 ms ✓</text>
                  <text x="341" y="154" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">24h TTL auto-expires old keys</text>

                  {/* First Seen */}
                  <rect x="516" y="40" width="146" height="62" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="589" y="64" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">1st Time → Send ✓</text>
                  <text x="589" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Enqueue &amp; 202 OK</text>

                  {/* Duplicate */}
                  <rect x="516" y="114" width="146" height="62" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="589" y="138" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#a8402f">Duplicate → Skip</text>
                  <text x="589" y="157" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Return 200 · $0 SMS</text>

                  {/* Bottom summary pill */}
                  <rect x="96" y="198" width="488" height="44" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    Senior Interview Bonus: Dedup at BOTH Ingestion (API) and Worker (DB log)!
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                    Stops duplicate caller retries AND duplicate queue redeliveries
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and guardrails steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Email</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Burst / Push</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Prefs</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Idempotency</span>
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
 * 3. STEP 3 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Basic",
    state: "Sync · Fragile",
    tone: "bad" as const,
    status: "Blocks Caller",
    statusTone: "bad" as const,
    note: "Naive MVP (Minimum Viable Product): Checkout or Auth calls APNs, Twilio, and SendGrid synchronously. If Twilio takes 4 seconds or goes down, user checkout hangs and fails — never couple core user flows to third-party messaging APIs!",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "2 · Separate Queues",
    state: "Isolated Lanes",
    tone: "info" as const,
    status: "~5 ms Async ✓",
    statusTone: "client" as const,
    note: "Insert a Notification API + separate Kafka / SQS (Simple Queue Service) queues per channel (Push, SMS, Email). Now Checkout returns in ~5 ms, and a 5-million email blast can never delay a critical SMS or Push alert!",
    anchor: { x: 533, y: 18 },
  },
  {
    pill: "3 · Dedup & Limit",
    state: "Redis Guard",
    tone: "cache" as const,
    status: "Zero Spam ✓",
    statusTone: "cache" as const,
    note: "Before enqueueing, the Notification API checks Redis for three things in ~1 ms: (1) SETNX idempotency_key to drop duplicates, (2) user opt-out & quiet-hour prefs, and (3) per-user fatigue rate limits.",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "4 · Retries & DLQ",
    state: "Backoff + DLQ",
    tone: "warn" as const,
    status: "Resilient ✓",
    statusTone: "warn" as const,
    note: "Channel workers retry transient 5xx / 429 provider errors with exponential backoff + jitter (e.g., 2s → 4s → 8s). After max attempts (or malformed payloads), messages move to a DLQ (Dead Letter Queue) so engineers get alerted and can replay safely.",
    anchor: { x: 533, y: 100 },
  },
  {
    pill: "5 · Templates",
    state: "Versioned i18n",
    tone: "db" as const,
    status: "Zero Deploy ✓",
    statusTone: "db" as const,
    note: "Store versioned, localized templates (e.g., otp_login_v3 in English, Spanish, Hindi) in a Template Service cached in memory. Workers plug in variables like {{code}} at send time — product teams update copy without redeploying backend services!",
    anchor: { x: 533, y: 100 },
  },
  {
    pill: "6 · Delivery Receipts",
    state: "Webhooks + Log",
    tone: "ok" as const,
    status: "Full Audit ✓",
    statusTone: "server" as const,
    note: "External providers call back your Webhook Receiver with delivery receipts (sent, delivered, bounced, invalid_token). You update the Notification Log DB (Database) for analytics/debugging and automatically prune dead mobile push tokens!",
    anchor: { x: 533, y: 254 },
  },
];

export function NotificationArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasQueues = idx >= 1;
  const hasDedup = idx >= 2;
  const hasRetries = idx >= 3;
  const hasTemplates = idx >= 4;
  const hasReceipts = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Notification System architecture step by step: Synchronous MVP → Isolated Channel Queues → Redis Dedup &amp; Rate Limits → Exponential Retries &amp; DLQ → Templates → Delivery Receipts.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Services → API → Queues → Workers → Providers</span>
            <span className={s.stageBadge} data-tone={step.statusTone}>
              {step.status}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated notification system architecture showing Caller Services, Notification API with Redis guards, Isolated Channel Queues, Channel Workers with Retries and Templates, and External Providers with Delivery Receipts">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              {/* Callers -> Notification API */}
              <path d="M 142 132 L 194 132" stroke={idx === 0 ? "#a8402f" : "#1e3568"} strokeWidth="2.4" fill="none" />
              {/* API -> Channel Queues */}
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={hasQueues ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasQueues ? "2.4" : "1.5"}
                strokeDasharray={hasQueues ? undefined : "5 4"}
                fill="none"
              />
              {/* API / Queues -> Workers */}
              <path
                d="M 326 132 L 404 132"
                stroke={hasRetries || hasTemplates ? "#b7852b" : hasQueues ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasQueues ? "2.2" : "1.5"}
                strokeDasharray={hasQueues ? undefined : "4 4"}
                fill="none"
              />
              {/* API -> Providers (direct in Step 0, or receipt loop in Step 5) */}
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={idx === 0 ? "#a8402f" : hasReceipts ? "#244019" : "#d6cfc4"}
                strokeWidth={idx === 0 || hasReceipts ? "2.4" : "1.5"}
                strokeDasharray={hasReceipts ? "5 3" : undefined}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={idx === 0 ? "#a8402f" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
              </circle>
              {hasQueues && (
                <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.5s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {(hasRetries || hasTemplates) && (
                <circle r="4.1" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {idx === 0 && (
                <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.3s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}
              {hasReceipts && (
                <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 404 214 L 368 214 L 368 158 L 326 158" />
                </circle>
              )}

              {/* Left: Caller Services */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill="#dfebf9"
                stroke="#2a2622"
                strokeWidth="1.8"
              />
              <image href="/icons/notifications/bell-alert.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Caller Services</text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f473f">Auth · Orders</text>

              {/* Center: Notification API */}
              <rect
                x="194"
                y="62"
                width="132"
                height="140"
                rx="15"
                fill={hasDedup ? "#fde9ef" : "#fff"}
                stroke={idx === 2 ? "#7b2541" : "#2a2622"}
                strokeWidth={idx === 2 ? "2.2" : "1.9"}
              />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasDedup ? "#7b2541" : "#2a2622"}>
                Notification API
              </text>
              <rect
                x="204"
                y="160"
                width="112"
                height="30"
                rx="9"
                fill={idx === 0 ? "#fce0dc" : hasDedup ? "#fff" : "#e2f2d7"}
                stroke={idx === 0 ? "#a8402f" : hasDedup ? "#7b2541" : "#244019"}
                strokeWidth="1.3"
              />
              <text x="260" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 0 ? "#a8402f" : hasDedup ? "#7b2541" : "#244019"}>
                {idx === 0 ? "Sync Call ⚠" : hasDedup ? "Dedup + Prefs ✓" : "202 Async ✓"}
              </text>

              {/* Top-Right: Isolated Channel Queues */}
              <g opacity={hasQueues ? 1 : 0.34}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#f2eaf9"
                  stroke="#4f3285"
                  strokeWidth={idx === 1 ? "2.2" : "1.6"}
                />
                <text x="420" y="40" fontSize="11.2" fontWeight="800" fill="#4f3285">
                  Isolated Channel Queues (Kafka / SQS)
                </text>
                {["Push Q", "SMS Q", "Email Q"].map((q, qi) => (
                  <g key={q}>
                    <rect x={420 + qi * 78} y="49" width="70" height="24" rx="7" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                    <text x={455 + qi * 78} y="65" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">{q}</text>
                  </g>
                ))}
              </g>

              {/* Middle-Right: Channel Workers + Retries / Templates */}
              <g opacity={hasQueues ? 1 : 0.34}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 3 || idx === 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.2" fontWeight="800" fill="#6b4910">
                  {hasTemplates
                    ? "Workers + Templates (i18n) + DLQ"
                    : hasRetries
                      ? "Channel Workers + Backoff + DLQ"
                      : "Dedicated Channel Workers"}
                </text>
                <text x="420" y="141" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  {hasTemplates
                    ? "Render {{code}} · Backoff retries · Poison → DLQ"
                    : hasRetries
                      ? "2s → 4s → 8s jitter retry · Poison pill → DLQ ✓"
                      : "Independent pools per channel (Push / SMS / Email)"}
                </text>
              </g>

              {/* Bottom-Right: External Providers & Delivery Receipts */}
              <rect
                x="404"
                y="178"
                width="258"
                height="74"
                rx="14"
                fill={hasReceipts ? "#e2f2d7" : "#dfebf9"}
                stroke={hasReceipts ? "#244019" : "#1e3568"}
                strokeWidth={idx === 0 || hasReceipts ? "2.2" : "1.6"}
              />
              <text x="420" y="200" fontSize="11.2" fontWeight="800" fill={hasReceipts ? "#244019" : "#1e3568"}>
                {hasReceipts ? "Providers + Delivery Receipt Webhooks" : "External Providers (3rd-Party APIs)"}
              </text>
              {["APNs/FCM", "Twilio SMS", "SendGrid"].map((pv, pi) => (
                <g key={pv}>
                  <rect x={420 + pi * 78} y="212" width="70" height="26" rx="8" fill="#fff" stroke={hasReceipts ? "#244019" : "#1e3568"} strokeWidth="1.2" />
                  <text x={455 + pi * 78} y="229" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={hasReceipts ? "#244019" : "#1e3568"}>{pv}</text>
                </g>
              ))}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Dedup &amp; Prefs</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Channel Queues</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Retries / Templates / DLQ</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Webhooks &amp; Log</span>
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
 * 4. STEP 4 — 4 KEY DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · At-Least-Once",
    state: "Never drop critical",
    tone: "info" as const,
    title: "1/4 · At-Least-Once + Dedup",
    sub: "Never lose an OTP or fraud alert",
    points: [
      "Exactly-once across external SMS vendors is impossible",
      "Use at-least-once queues + worker retries on failure",
      "Pair with Redis SETNX + client dedup to hide doubles",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Because third-party networks (carriers, APNs, SMTP) can time out after delivering a message, true exactly-once is impossible. Guarantee at-least-once delivery so critical alerts are never lost, and guard with Redis idempotency keys + notification_id dedup on mobile clients.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Priority Lanes",
    state: "P0 OTP beats Promo",
    tone: "ok" as const,
    title: "2/4 · Priority Queue Lanes",
    sub: "Separate P0 Critical from P2 Bulk",
    points: [
      "P0 Critical: OTPs, fraud, 2FA (< 3 sec target)",
      "P1 Transactional: order shipped, password reset",
      "P2 Bulk Promo: flash sales — never blocks P0!",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Never put a 5-million marketing blast in the same queue as login OTPs (One-Time Passwords)! Split queues by priority (P0 Critical, P1 Transactional, P2 Bulk) with dedicated P0 worker pools so security codes always jump straight to the front.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Quiet Hours",
    state: "Respect local DND",
    tone: "warn" as const,
    title: "3/4 · Quiet Hours (DND)",
    sub: "Defer promos during user sleep",
    points: [
      "Check user timezone (e.g., 10 PM – 8 AM local)",
      "Park P2 promos in a Delayed Schedule Queue",
      "P0 OTP / security alerts always bypass Quiet Hours",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Waking users at 3 AM with a discount push drives instant uninstalls. Check each user's local timezone and Do Not Disturb (DND) window: hold non-urgent promos in a delayed queue until 8 AM local time, while letting P0 security alerts bypass DND.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Channel Fallback",
    state: "Multi-vendor safety",
    tone: "db" as const,
    title: "4/4 · Channel & Vendor Fallback",
    sub: "Survive dead tokens & outages",
    points: [
      "Push unacked or invalid token → fall back to SMS/Email",
      "Primary SMS vendor (Twilio) 5xx → route to AWS SNS",
      "Circuit breaker shifts traffic automatically in seconds",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Third-party gateways have regional outages and users disable push permissions. Keep a secondary SMS vendor (e.g., Twilio + AWS SNS) behind a circuit breaker, and for critical alerts fall back from Push → SMS → Email if delivery receipts show failure.",
    anchor: { x: 505, y: 256 },
  },
];

export function NotificationTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 follow-up trade-offs interviewers always ask: At-Least-Once + Dedup, Priority Queue Lanes, Quiet Hours (DND), and Channel / Vendor Fallback.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Notification System Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Notification trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing At-Least-Once delivery, Priority Lanes, Quiet Hours, and Channel Fallback">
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
 * 5. STEP 5 — CHOOSE THE RIGHT NOTIFICATION LANE (moments: 4)
 * ========================================================================== */

const NOTIF_CHOOSE_CASES = [
  {
    id: "otp",
    title: "1 · OTP / Security",
    signal: "Login 2FA code or suspicious card charge — must arrive in < 3s",
    winner: "p0" as const,
    winnerTone: "bad" as const,
    winnerLabel: "P0 Lane + Fallback",
    winnerTools: "P0 Queue · Bypass DND · 2 SMS Vendors",
    why: "Security codes expire in minutes and block user login. Route them to a dedicated P0 Priority Queue that bypasses Quiet Hours and promo caps, with automatic failover from Twilio to AWS SNS if the primary SMS vendor stalls.",
    switchLater: "Migrate frequent users to free app-based Push or Passkey 2FA to cut SMS spend by 70%+ while keeping SMS as fallback.",
    p0Note: "Winner! Dedicated P0 workers + vendor failover",
    txnNote: "Too slow if transactional queue backs up",
    bulkNote: "Dangerous: promo spikes would expire the OTP!",
  },
  {
    id: "order",
    title: "2 · Order Shipped",
    signal: "Package left warehouse — timely, templated, needs receipt log",
    winner: "txn" as const,
    winnerTone: "client" as const,
    winnerLabel: "P1 Transactional",
    winnerTools: "P1 Queue · i18n Template · Webhooks",
    why: "Order updates are high-value user expectations (not promos), so use the P1 Transactional Queue with localized templates, Redis idempotency (order_id + status), and delivery receipt webhooks to track bounces.",
    switchLater: "Add Push → Email fallback if mobile delivery receipts report an uninstalled app or invalid push token.",
    p0Note: "Overkill: wastes expensive P0 SMS reserve capacity",
    txnNote: "Winner! Fast P1 Push/Email + full audit trail",
    bulkNote: "Bad UX: shipping updates shouldn't wait for promos",
  },
  {
    id: "flash",
    title: "3 · Flash Sale Blast",
    signal: "5 million users at once — must protect providers & stop fatigue",
    winner: "bulk" as const,
    winnerTone: "warn" as const,
    winnerLabel: "P2 Bulk + Rate Cap",
    winnerTools: "P2 Queue · Token Bucket · Opt-Out Check",
    why: "High-volume marketing blasts belong strictly in P2 Bulk Queues with strict opt-out checks, per-user daily fatigue caps, and Token Bucket provider pacing so you never trigger HTTP 429 bans or starve P0 OTP traffic.",
    switchLater: "Pre-segment audiences into regional waves (staggered by timezone) to smooth peak worker CPU and database load.",
    p0Note: "Disaster: 5M promos would melt P0 login codes!",
    txnNote: "Would delay real-time order & payment receipts",
    bulkNote: "Winner! Paced P2 workers + strict opt-out guard",
  },
  {
    id: "digest",
    title: "4 · Daily Digest",
    signal: "Morning summary email of 12 likes & comments — batch & respect DND",
    winner: "bulk" as const,
    winnerTone: "db" as const,
    winnerLabel: "Scheduled Batch + DND",
    winnerTools: "Aggregator · Quiet Hours · Batch Email",
    why: "Instead of firing 12 noisy pings overnight, aggregate low-urgency social events per user, hold them through local Quiet Hours (DND), and dispatch one crisp morning digest email via the P2 Bulk Email lane.",
    switchLater: "Let power users toggle instant Push for direct @mentions while keeping likes and follows batched in the digest.",
    p0Note: "Never wake users at 3 AM for social likes",
    txnNote: "12 separate alerts cause notification fatigue",
    bulkNote: "Winner! Batched + timezone-aware 8 AM delivery",
  },
] as const;

export function NotificationChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), NOTIF_CHOOSE_CASES.length - 1);
  const c = NOTIF_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "p0",
      label: "P0 Priority Lane + Multi-Vendor Fallback",
      icon: "/icons/notifications/bell-alert.jpg",
      y: 18,
      note: c.p0Note,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "p0",
    },
    {
      key: "txn",
      label: "P1 Transactional Queue + Templates + Receipts",
      icon: "/icons/storage/server-node.jpg",
      y: 74,
      note: c.txnNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "txn",
    },
    {
      key: "bulk",
      label: "P2 Bulk Lane + Rate Caps + Quiet Hours",
      icon: "/icons/notifications/megaphone-fanout.jpg",
      y: 130,
      note: c.bulkNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "bulk",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world notification scenarios to the right priority lane, rate-limit policy, and fallback strategy in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {NOTIF_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning notification lane comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning lane →</text>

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
              <text x="360" y={lane.y + 20} fontSize="10.2" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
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
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Notification Hub: State the scale (10M/day, ~115/sec avg, 10K+/sec bursts), then walk the 3 branches — Dedup & User Prefs (Redis SETNX + Opt-Out), Priority & Channel Queues (P0 OTP vs P2 Promo), and Delivery Resilience (Retries, DLQ, Vendor Failover).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · No Duplicates",
    say: "Point at Branch 1 (Dedup & Opt-Out): Every POST /notify includes a caller idempotency_key. We run an atomic Redis SETNX with a 24-hour TTL (Time To Live) before enqueueing so caller retries return 200 OK without double-sending, and workers also dedup against the Notification Log DB.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Provider Down",
    say: "Point at Branch 3 (Retries, DLQ & Failover): Workers retry transient 5xx / 429 errors with exponential backoff and jitter, parking poison pills in a DLQ (Dead Letter Queue). If a primary SMS vendor like Twilio fails a circuit breaker, traffic shifts automatically to AWS SNS — or falls back from Push to SMS/Email.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q3 · OTP First",
    say: "Point at Branch 2 (Priority & Channel Queues): Isolate queues both by channel (Push, SMS, Email) and by priority (P0 Critical, P1 Transactional, P2 Bulk). Dedicated P0 workers guarantee login OTPs (One-Time Passwords) arrive in under 3 seconds even during a 5-million flash-sale blast!",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Respect Opt-Out",
    say: "Point above the middle wire: Before enqueueing any message, we check a ~4 GB Redis User Preferences cache (~1 ms) for per-channel opt-outs and local Quiet Hours (DND). Unsubscribes invalidate Redis immediately via write-through, while P0 security alerts bypass promo caps and DND.",
    anchor: { x: 265, y: 112 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you prevent sending duplicate notifications?",
    a: "Require an idempotency_key on POST /notify, guard ingestion with Redis SETNX (24h TTL), and dedup worker sends against the Notification Log DB.",
  },
  {
    tab: 2,
    q: "Q2 · What happens if Twilio or APNs goes down mid-burst?",
    a: "Queues buffer messages, workers retry with exponential backoff + jitter, poison pills move to a DLQ, and circuit breakers fail over to a secondary vendor or channel.",
  },
  {
    tab: 3,
    q: "Q3 · How do you keep login OTPs fast during a 5M promo blast?",
    a: "Split into separate P0 Critical, P1 Transactional, and P2 Bulk queues with isolated per-channel workers so marketing blasts never starve OTPs.",
  },
  {
    tab: 4,
    q: "Q4 · How do you enforce user opt-outs and Quiet Hours at 10K/sec?",
    a: "Serve opt-out flags and local timezones from a ~4 GB Redis cache (~1 ms), deferring P2 promos during DND while letting P0 security alerts bypass.",
  },
] as const;

const PITCH_30S =
  "A Notification System handles ~10M messages/day (~115/sec average, spiking to 10,000+/sec during flash sales) across Push, SMS (Short Message Service), and Email. First, callers post to a stateless Notification API (Application Programming Interface) with an idempotency_key; we check Redis SETNX to stop duplicates, read a ~4 GB Redis User Preferences cache for opt-outs and Quiet Hours, enforce per-user fatigue caps, and return HTTP 202 Accepted in ~5 ms (milliseconds). Next, we route into isolated Kafka or SQS queues split by channel and priority — P0 Critical for sub-3-second OTPs (One-Time Passwords), P1 Transactional, and P2 Bulk — so marketing blasts never block security codes. Finally, dedicated workers render localized templates, pace provider quotas with Token Buckets, retry failures with exponential backoff into a DLQ (Dead Letter Queue), fail over across backup vendors, and record delivery receipts via webhooks.";

const MEMORY_PILLS = [
  "10M/day (~115/s Avg · 10K+/s Burst)",
  "Push 60% Free · SMS 10% Expensive",
  "Separate Queues: Channel × Priority (P0/P1/P2)",
  "Redis SETNX (24h TTL) = Zero Duplicates",
  "~4 GB Redis Prefs = Opt-Out + Quiet Hours",
  "Backoff + DLQ + Vendor Failover + Webhooks",
];

export function NotificationInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showDedup = idx === 0 || idx === 1 || idx === 4;
  const showPriority = idx === 0 || idx === 3;
  const showResilience = idx === 0 || idx === 2;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Notification System whiteboard: connect the Notification Hub to Dedup &amp; Opt-Out Guards, Priority &amp; Channel Queues, and Delivery Resilience (Retries, DLQ, and Vendor Failover).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Notification Hub to Dedup and Opt-Out, Priority and Channel Queues, and Retries with Dead Letter Queue and Failover">
          {/* Dynamic outer-rim anchor (flush on top/bottom rims, never inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Notification Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/notifications/bell-alert.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Notification API</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">10M/day · 10K+/s</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showDedup ? "#7b2541" : "#d6cfc4"} strokeWidth={showDedup ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showPriority || idx === 4 ? "#244019" : "#d6cfc4"} strokeWidth={showPriority || idx === 4 ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showResilience ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showResilience ? "2.4" : "1.5"}
            strokeDasharray={idx === 2 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showDedup && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showPriority && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showResilience && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Opt-Out & DND badge on middle wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 4 && (
            <g>
              <rect x="192" y="120" width="146" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="265" y="135" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                Opt-Out + Quiet Hours
              </text>
            </g>
          )}

          {/* Branch 1: Dedup & Opt-Out */}
          <g opacity={showDedup ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 1 || idx === 4 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="11.8" fontWeight="800" fill="#7b2541">1 · Dedup &amp; Opt-Out</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">Redis SETNX (24h) · ~4 GB Prefs &amp; DND</text>
          </g>

          {/* Branch 2: Priority & Channel Queues */}
          <g opacity={showPriority ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/notifications/megaphone-fanout.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="11.8" fontWeight="800" fill="#244019">2 · Priority &amp; Channel Queues</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">P0 OTP (&lt;3s) vs P2 Promo · Push/SMS/Email</text>
          </g>

          {/* Branch 3: Retries, DLQ & Failover */}
          <g opacity={showResilience ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 2 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/notifications/bell-alert.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="11.8" fontWeight="800" fill="#7c271b">3 · Retries, DLQ &amp; Failover</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">Backoff + DLQ · Backup SMS · Webhooks</text>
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
          <small>Step 1 · Size &amp; Guard</small>
          <span>10M/day (10K+/s bursts), Push/SMS/Email costs, Redis SETNX dedup, and ~4 GB pref cache.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Isolate Queues</small>
          <span>Split Kafka/SQS by channel and priority (P0 OTP &lt; 3s vs P2 Bulk) with versioned templates.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Survive Outages</small>
          <span>Exponential backoff + DLQ, Token Bucket vendor pacing, multi-vendor failover, and webhooks.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I decouple ingestion from delivery with isolated channel and priority queues so a 5M promo blast never delays a P0 OTP, guard against duplicates and opt-outs in Redis before enqueueing, and protect third-party delivery with exponential backoff, a DLQ, and backup vendor failover.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will put all Push, SMS, and Email jobs into one shared queue and call Twilio directly from the Checkout service — we can guarantee exactly-once delivery with retries.&rdquo;
        </div>
      </div>
    </div>
  );
}
