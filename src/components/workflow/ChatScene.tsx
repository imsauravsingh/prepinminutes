"use client";

/*
 * Bespoke white-stage visual scenes for Design a Chat System (WhatsApp / Slack):
 *   0. ChatIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Type & Send, Live Delivery, Read Receipts
 *   1. ChatPillarsScene   (Step 2, moments: 2) — Live Socket (Online) vs Inbox Store (Offline) + At a glance + mini SVG
 *   2. ChatSizingScene    (Step 3, moments: 6) — Scope, 50M DAU, 100B Msg/day, Persistent Sockets, Storage Math, Ordering IDs
 *   3. ChatArchScene      (Step 5, moments: 6) — Basic Poll, WebSocket Hub, Presence Redis, Message DB, Offline Push, Group Fan-Out
 *   4. ChatTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight: 1-to-1 vs Group, Ordered IDs, Presence Heartbeat, Sync Across Devices
 *   5. ChatChooseScene    (Step 7, moments: 4) — DM App, Team Slack, Support Widget, Giant Channel
 *   6. ChatInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./ChatScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A REAL-TIME CHAT APP? (Dual-Phone Live Chat App Demo)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Type & Send", "3 · Live Delivery", "4 · Read Receipts"] as const;

const QUICK_REPLIES = ["On my way!", "Got tickets", "👍"] as const;

type ChatBubble = {
  id: number;
  from: "maya" | "leo";
  text: string;
  time: string;
  queued?: boolean;
};

export function ChatIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [draft, setDraft] = useState("Hey Leo! Still on for coffee at 5?");
  const [firstText, setFirstText] = useState("Hey Leo! Still on for coffee at 5?");
  const [extraMsgs, setExtraMsgs] = useState<ChatBubble[]>([]);
  const [airplane, setAirplane] = useState(false);
  const [burstBanner, setBurstBanner] = useState(false);
  const [refreshNudge, setRefreshNudge] = useState(false);
  const [nextId, setNextId] = useState(2);

  const focusLeo = step === 2 || step === 3;
  const isSent = step >= 1;
  const isDelivered = step >= 2 && !airplane;
  const isRead = step >= 3 && !airplane;

  const queuedCount =
    (airplane && step >= 1 ? 1 : 0) + extraMsgs.filter((m) => m.from === "maya" && m.queued).length;
  const hasLeoReplied = extraMsgs.some((m) => m.from === "leo" && !m.queued);
  const showTypingOnMaya = step === 3 && !airplane && !hasLeoReplied;

  // Build visible bubbles for Maya's phone (always shows her own sent bubbles + delivered Leo replies)
  const mayaBubbles: (ChatBubble & { status?: "sent" | "delivered" | "read" | "queued" })[] = [];
  if (isSent) {
    mayaBubbles.push({
      id: 1,
      from: "maya",
      text: firstText,
      time: "9:41",
      status: airplane ? "queued" : isRead ? "read" : isDelivered ? "delivered" : "sent",
    });
  }
  for (const m of extraMsgs) {
    if (m.from === "maya") {
      mayaBubbles.push({
        ...m,
        status: m.queued ? "queued" : isRead ? "read" : "delivered",
      });
    } else if (!m.queued) {
      mayaBubbles.push(m);
    }
  }
  const visibleMaya = mayaBubbles.slice(-3);

  // Build visible bubbles for Leo's phone (only sees delivered Maya bubbles + his own replies)
  const leoBubbles: ChatBubble[] = [];
  if (isDelivered) {
    leoBubbles.push({
      id: 1,
      from: "maya",
      text: firstText,
      time: "9:41",
    });
  }
  for (const m of extraMsgs) {
    if (m.from === "maya" && !m.queued) {
      leoBubbles.push(m);
    } else if (m.from === "leo") {
      leoBubbles.push(m);
    }
  }
  const visibleLeo = leoBubbles.slice(-3);

  const handleMayaSend = () => {
    const clean = draft.trim();
    if (!clean) return;
    setBurstBanner(false);
    setRefreshNudge(false);
    if (step === 0) {
      setFirstText(clean);
      setDraft("");
      onPick?.(1);
      return;
    }
    const id = nextId;
    setNextId((n) => n + 1);
    setExtraMsgs((prev) => [
      ...prev,
      { id, from: "maya", text: clean, time: "9:42", queued: airplane },
    ]);
    setDraft("");
    if (step === 1 && !airplane) {
      onPick?.(2);
    }
  };

  const handleLeoQuickReply = (replyText: string) => {
    setBurstBanner(false);
    const id = nextId;
    setNextId((n) => n + 1);
    setExtraMsgs((prev) => [
      ...prev,
      { id, from: "leo", text: replyText, time: "9:42", queued: airplane },
    ]);
    if (!airplane && step < 3) {
      onPick?.(3);
    }
  };

  const handleToggleAirplane = () => {
    if (airplane) {
      // Reconnecting: burst all queued messages through!
      const hadQueued = queuedCount > 0 || extraMsgs.some((m) => m.queued);
      setAirplane(false);
      setExtraMsgs((prev) => prev.map((m) => ({ ...m, queued: false })));
      if (hadQueued) {
        setBurstBanner(true);
        if (step < 2) onPick?.(2);
      }
    } else {
      setAirplane(true);
      setBurstBanner(false);
    }
  };

  const bridgeTone =
    step === 0
      ? "pain"
      : airplane
        ? "queued"
        : step === 1
          ? "sent"
          : step === 2
            ? "live"
            : "read";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how <b>WhatsApp / iMessage</b> works across <b>two real phones</b> — type a message on <b>Maya&apos;s Phone</b>, tap a quick reply on <b>Leo&apos;s Phone</b>, or flip <b>Airplane Mode</b> to watch messages wait safely and burst through on reconnect!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="End-user chat story steps">
            {INTRO_STEPS.map((label, i) => (
              <button
                key={label}
                type="button"
                className={s.pillCompact}
                aria-pressed={step === i}
                onClick={() => {
                  setBurstBanner(false);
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
          {/* LEFT SMARTPHONE: MAYA'S PHONE */}
          <div
            className={s.mobileDevice}
            data-focus={!focusLeo}
            data-point-now={!focusLeo ? "" : undefined}
            data-point-under={!focusLeo ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 0 : 1)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Maya&apos;s Phone</span>
                <span className={s.rolePill} data-tone={step === 0 ? "pain" : isRead ? "blue" : "online"}>
                  {step === 0 ? "Manual" : isRead ? "✓✓ Read" : isDelivered ? "✓✓ Live" : "✓ Sent"}
                </span>
              </div>

              <div className={s.chatAppHeader}>
                <div className={s.avatarCircle} data-tone="leo">L</div>
                <div className={s.chatHeaderMeta}>
                  <b>Leo</b>
                  <span className={s.presenceText} data-tone={airplane ? "offline" : showTypingOnMaya ? "typing" : "online"}>
                    {airplane
                      ? "Last seen 9:41"
                      : step === 0
                        ? "Status unknown"
                        : showTypingOnMaya
                          ? "typing…"
                          : "● Online"}
                  </span>
                </div>
                <span className={s.appMiniTag}>Chat</span>
              </div>

              <div className={s.chatWallpaper}>
                {step === 0 && (
                  <div className={s.painCallout}>
                    <b>⚠ Old refresh-only chat</b>
                    <span>You send a note and keep pulling down to refresh — no clue if Leo even got it.</span>
                  </div>
                )}

                {visibleMaya.map((m) => (
                  <div
                    key={m.id}
                    className={m.from === "maya" ? s.bubbleMayaOut : s.bubbleMayaIn}
                  >
                    <span>{m.text}</span>
                    <div className={s.bubbleMeta}>
                      <span>{m.time}</span>
                      {m.from === "maya" && (
                        <span
                          className={
                            m.status === "read"
                              ? s.ticksBlue
                              : m.status === "queued"
                                ? s.ticksQueued
                                : s.ticksGrey
                          }
                          aria-label={
                            m.status === "read"
                              ? "Read"
                              : m.status === "delivered"
                                ? "Delivered"
                                : m.status === "queued"
                                  ? "Saved and waiting"
                                  : "Sent"
                          }
                        >
                          {m.status === "read" || m.status === "delivered" ? "✓✓" : "✓"}
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {showTypingOnMaya && (
                  <div className={s.typingBubble} aria-label="Leo is typing">
                    <span className={s.typingDot} />
                    <span className={s.typingDot} />
                    <span className={s.typingDot} />
                    <small>typing…</small>
                  </div>
                )}

                {airplane && step >= 1 && (
                  <span className={s.queuedHintPill}>
                    ✓ Saved safely · Waiting for Leo&apos;s signal
                  </span>
                )}
              </div>

              <div className={s.phoneComposer} onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  aria-label="Message from Maya to Leo"
                  className={s.phoneInput}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleMayaSend();
                  }}
                  placeholder="Message Leo…"
                />
                <button
                  type="button"
                  className={s.phoneSendBtn}
                  data-hot={step === 0 || step === 1}
                  aria-label="Send message"
                  onClick={handleMayaSend}
                >
                  ↑
                </button>
              </div>
            </div>
          </div>

          {/* CENTER: LIVE DELIVERY BRIDGE */}
          <div className={s.deliveryBridge} aria-label="Live delivery status bridge">
            <span className={s.bridgePill} data-tone={bridgeTone}>
              {step === 0
                ? "No link"
                : airplane
                  ? `✈ Queued${queuedCount > 0 ? ` (${queuedCount})` : ""}`
                  : step === 1
                    ? "✓ Sent"
                    : step === 2
                      ? "✓✓ Live"
                      : "✓✓ Read"}
            </span>

            <svg width="56" height="28" viewBox="0 0 56 28" aria-hidden="true">
              <path
                d="M 4 14 L 52 14"
                stroke={
                  step === 0
                    ? "#c96f62"
                    : airplane
                      ? "#b7852b"
                      : step === 1
                        ? "#b7852b"
                        : step === 2
                          ? "#244019"
                          : "#1d6ce0"
                }
                strokeWidth="2.2"
                strokeDasharray={step === 0 || airplane ? "3 4" : "5 3"}
                fill="none"
              />
              {step >= 1 && !airplane && (
                <circle
                  r="4"
                  fill={step === 1 ? "#fff3d6" : step === 2 ? "#e2f2d7" : "#dfebf9"}
                  stroke={step === 1 ? "#6b4910" : step === 2 ? "#244019" : "#1d6ce0"}
                  strokeWidth="1.6"
                >
                  <animateMotion
                    dur="1.3s"
                    repeatCount="indefinite"
                    path={step === 3 ? "M 50 14 L 6 14" : "M 6 14 L 50 14"}
                  />
                </circle>
              )}
              {airplane && step >= 1 && (
                <g transform="translate(28, 14)">
                  <rect x="-8" y="-6" width="16" height="12" rx="3" fill="#fff3d6" stroke="#6b4910" strokeWidth="1.4" />
                  <path d="M -5 -2 L 0 2 L 5 -2" fill="none" stroke="#6b4910" strokeWidth="1.3" />
                </g>
              )}
            </svg>

            <div className={s.tickLadder} aria-hidden="true">
              <span data-on={step >= 1}>✓</span>
              <span data-on={step >= 2 && !airplane}>✓✓</span>
              <span data-blue={step >= 3 && !airplane}>✓✓</span>
            </div>

            <span className={s.bridgeSub}>
              {step === 0
                ? "Refresh?"
                : airplane
                  ? "Waiting"
                  : step === 1
                    ? "Saved"
                    : step === 2
                      ? "Instant"
                      : "Blue tick"}
            </span>
          </div>

          {/* RIGHT SMARTPHONE: LEO'S PHONE */}
          <div
            className={s.mobileDevice}
            data-leo="true"
            data-focus={focusLeo}
            data-point-now={focusLeo ? "" : undefined}
            data-point-under={focusLeo ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Leo&apos;s Phone</span>
                <button
                  type="button"
                  className={s.airplaneToggle}
                  aria-pressed={airplane}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleAirplane();
                  }}
                >
                  {airplane ? "✈ Airplane ON" : "● Online · ✈"}
                </button>
              </div>

              <div className={s.chatAppHeader}>
                <div className={s.avatarCircle} data-tone="maya">M</div>
                <div className={s.chatHeaderMeta}>
                  <b>Maya</b>
                  <span className={s.presenceText} data-tone={airplane ? "offline" : "online"}>
                    {airplane ? "No signal" : step === 0 ? "Pull to check" : "● Online"}
                  </span>
                </div>
                <span className={s.appMiniTag}>{airplane ? "Offline" : "Live"}</span>
              </div>

              <div className={s.chatWallpaper}>
                {airplane && (
                  <div className={s.offlineBanner} onClick={(e) => e.stopPropagation()}>
                    <span>
                      ✈ <b>Airplane mode</b> — {queuedCount > 0 ? `${queuedCount} message${queuedCount > 1 ? "s" : ""} waiting safely` : "no live signal"}
                    </span>
                    <button type="button" className={s.reconnectBtn} onClick={handleToggleAirplane}>
                      Reconnect
                    </button>
                  </div>
                )}

                {burstBanner && !airplane && (
                  <span className={s.burstBadge}>
                    ✓✓ Reconnected — queued chat burst through!
                  </span>
                )}

                {step === 0 && !airplane && (
                  <div className={s.emptyRefreshBox}>
                    <span className={s.painBadge}>Waiting… pull to refresh?</span>
                    <span className={s.emptyHint}>
                      {refreshNudge
                        ? "Still empty! Without live chat, Leo has to keep refreshing manually."
                        : "Friends miss new notes until they manually refresh the screen."}
                    </span>
                    <button
                      type="button"
                      className={s.refreshBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setRefreshNudge(true);
                      }}
                    >
                      ↻ Pull to refresh
                    </button>
                  </div>
                )}

                {step === 1 && !airplane && (
                  <div className={s.emptyRefreshBox}>
                    <span className={s.inFlightBadge}>Message saved (✓) · On its way…</span>
                    <span className={s.emptyHint}>
                      Maya&apos;s bubble just left her phone. Press <b>Next</b> to watch it pop in live!
                    </span>
                  </div>
                )}

                {visibleLeo.map((m) => (
                  <div
                    key={m.id}
                    className={m.from === "leo" ? s.bubbleLeoOut : s.bubbleLeoIn}
                  >
                    <span>{m.text}</span>
                    <div className={s.bubbleMeta}>
                      <span>{m.time}</span>
                      {m.from === "leo" && (
                        <span className={m.queued ? s.ticksQueued : s.ticksBlue}>
                          {m.queued ? "✓" : "✓✓"}
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {step === 2 && !airplane && !burstBanner && (
                  <span className={s.solvedBadge}>✓✓ Popped in live — zero refresh!</span>
                )}

                {step === 3 && !airplane && !hasLeoReplied && (
                  <span className={s.readBadge}>Blue ✓✓ sent back · Tap a quick reply!</span>
                )}
              </div>

              {/* Clickable quick-reply chips */}
              <div className={s.quickReplyBar} onClick={(e) => e.stopPropagation()}>
                <div className={s.quickReplyRow} role="group" aria-label="Quick reply chips on Leo's phone">
                  {QUICK_REPLIES.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className={s.quickChip}
                      onClick={() => handleLeoQuickReply(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real apps */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Instant replies</span>
              <span className={s.introBenefitPill}>Works offline</span>
              <span className={s.introBenefitPill}>Typing live</span>
              <span className={s.introBenefitPill}>Read receipts</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>WhatsApp</span>
              <span className={s.introAppPill}>iMessage</span>
              <span className={s.introAppPill}>Slack</span>
              <span className={s.introAppPill}>Discord</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the everyday chat magic! Ready to see how engineers keep 50M people chatting live?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PATHS: LIVE SOCKET (ONLINE) vs INBOX STORE (OFFLINE)
 * ========================================================================== */

const CHAT_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Live Socket (Online)",
    icon: "/icons/chat/live-socket.jpg",
    badge: "WebSocket · < 50 ms",
    meta: "Keep a persistent two-way WebSocket tunnel open so messages push to online friends instantly",
    heading: "Live Socket (Online Path) — At a glance",
    tag: "Real-Time Push · Bidirectional",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like keeping a walkie-talkie channel open instead of hanging up and dialing a new phone call for every single sentence.",
      },
      {
        label: "What happens",
        text: "App upgrades HTTP (Hypertext Transfer Protocol) once into a persistent WebSocket over TCP (Transmission Control Protocol) connected to a Chat Gateway server.",
      },
      {
        label: "Routing lookup",
        text: "Sender's gateway checks Redis Presence (user_id → gateway_id) to find which server holds the recipient's live socket and forwards the frame.",
      },
      {
        label: "Core guarantee",
        text: "Sub-50 ms (milliseconds) live delivery, instant typing indicators, and immediate ✓✓ read receipts without wasteful polling.",
      },
    ],
    pro: "Eliminates thousands of empty HTTP polling requests per second and makes chat feel truly alive.",
    con: "Chat Gateways become stateful — each box holds ~500K–1M open TCP sockets and needs graceful draining on deploy.",
  },
  {
    id: "server" as const,
    title: "2 · Inbox Store (Offline)",
    icon: "/icons/chat/speech-bubble.jpg",
    badge: "DB + Push · Durable",
    meta: "Save every message durably first, fire a mobile Push Notification, and sync missed history on reconnect",
    heading: "Inbox Store (Offline & History Path) — At a glance",
    tag: "Durable Store · Zero Lost Chats",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a locked mailbox outside your house: if you aren't home to grab the letter in person, it waits safely until you open the door.",
      },
      {
        label: "What happens",
        text: "Every message gets a time-ordered Snowflake ID (Identifier) and writes to a partitioned Message DB (Database) like Cassandra or HBase before delivery.",
      },
      {
        label: "Offline wake-up",
        text: "If Redis shows the friend is offline, the server triggers APNs (Apple Push Notification service) or FCM (Firebase Cloud Messaging) to wake their phone.",
      },
      {
        label: "Reconnect sync",
        text: "When the user opens the app (or switches from phone to laptop), the client sends its last_seen_message_id cursor to fetch only missed messages.",
      },
    ],
    pro: "Zero lost messages across airplane mode, subway tunnels, phone restarts, or multi-device logins.",
    con: "Requires careful partitioning by channel_id + time-ordered message_id so history scrolls stay fast at 100B messages/day.",
  },
] as const;

export function ChatPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHAT_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CHAT_PILLARS[idx] ?? CHAT_PILLARS[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a real-time Chat System into its two core halves: a persistent <b>Live Socket</b> path for instant online delivery, and a durable <b>Inbox Store</b> path for offline push notifications and multi-device history sync.
        </span>
      </div>

      <div className={s.grid2}>
        {CHAT_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Live Socket path: Alice sends over WebSocket to Gateway A, checks Redis Presence, forwards to Gateway B, and pushes to Bob in under 50 milliseconds">
              {/* Wires painted BEFORE nodes */}
              <path d="M 134 59 L 194 59" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <path d="M 332 59 L 392 59" stroke="#7b2541" strokeWidth="2.3" fill="none" />
              <path d="M 520 59 L 566 59" stroke="#244019" strokeWidth="2.3" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.1s" path="M 134 59 L 194 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.5s" path="M 332 59 L 392 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.9s" path="M 520 59 L 566 59" />
              </circle>

              {/* Alice */}
              <rect x="14" y="22" width="120" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="74" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Alice App</text>
              <text x="74" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Open WebSocket</text>
              <text x="74" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Send &quot;Hi!&quot;</text>

              {/* Gateway A + Redis */}
              <rect x="194" y="18" width="138" height="82" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="263" y="42" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7b2541">Gateway A</text>
              <text x="263" y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2622">Redis: Bob → GW-B</text>
              <text x="263" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">Online ✓</text>

              {/* Gateway B */}
              <rect x="392" y="22" width="128" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="456" y="47" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Gateway B</text>
              <text x="456" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Holds Bob&apos;s socket</text>
              <text x="456" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Push frame →</text>

              {/* Bob */}
              <rect x="566" y="22" width="100" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="616" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Bob Phone</text>
              <text x="616" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">Live &lt; 50 ms</text>
              <text x="616" y="81" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1d6ce0">✓✓ Read</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Inbox Store path: Message writes to partitioned Cassandra DB first, triggers APNs or FCM push notification for offline user, and syncs missed history on reconnect">
              {/* Wires painted BEFORE nodes */}
              <path d="M 150 59 L 210 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 366 44 L 424 34" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 366 76 L 424 86" stroke="#244019" strokeWidth="2" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.1s" path="M 150 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 366 44 L 424 34" />
              </circle>

              {/* Gateway */}
              <rect x="14" y="22" width="136" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="82" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Chat Service</text>
              <text x="82" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Assign Snowflake ID</text>
              <text x="82" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Bob is Offline</text>

              {/* Message DB */}
              <rect x="210" y="20" width="156" height="78" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="288" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Message DB</text>
              <text x="288" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">PK: (channel_id, msg_id)</text>
              <text x="288" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Saved durably ✓</text>

              {/* Push Notification */}
              <rect x="424" y="10" width="242" height="46" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="438" y="29" fontSize="10.4" fontWeight="800" fill="#6b4910">APNs / FCM Push Alert</text>
              <text x="438" y="45" fontSize="8.9" fontWeight="700" fill="#4f473f">Wakes Bob&apos;s locked phone banner</text>

              {/* Sync on Reconnect */}
              <rect x="424" y="64" width="242" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="438" y="83" fontSize="10.2" fontWeight="800" fill="#244019">Cursor Sync on Reconnect</text>
              <text x="438" y="98" fontSize="8.9" fontWeight="700" fill="#4f473f">GET /sync?after=last_seen_id ✓</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & ORDERING IDS (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Chat interview with clear scope: 1-to-1 and group messaging (up to ~500 members), online presence & read receipts, offline push notifications, multi-device sync, < 100 ms (milliseconds) live delivery, and zero lost messages.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 50M DAU",
    state: "10M Concurrent",
    tone: "ok" as const,
    note: "Assume 50 million DAU (Daily Active Users). Roughly 20% are active at the same peak minute → ~10 million simultaneous open connections! Unlike normal web apps, memory for open TCP (Transmission Control Protocol) sockets is your first constraint.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · 100B Msg/day",
    state: "~1.2M Msg/sec",
    tone: "warn" as const,
    note: "At WhatsApp/Slack scale, users exchange ~100 billion messages/day (~1.15 million messages/sec average, ~3.5 million/sec at peak like New Year's Eve). Unlike URL Shorteners, chat is WRITE-HEAVY — every message is written once and read only a few times!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Persistent Sockets",
    state: "20–50 Gateways",
    tone: "cache" as const,
    note: "One tuned Linux Chat Gateway holding ~500K open WebSockets uses ~10–15 GB (Gigabytes) of RAM (Random Access Memory) (~20–30 KB per socket). Serving 10M concurrent users needs only ~20–50 stateful WebSocket Gateways with room for failover!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Storage Math",
    state: "10 TB/day Text",
    tone: "db" as const,
    note: "100B text messages/day × ~100 bytes average = ~10 TB (Terabytes)/day (~3.65 PB [Petabytes]/year). Store text in a wide-column LSM (Log-Structured Merge-tree) store like Cassandra/HBase, and offload photos/videos to Object Storage (S3) + CDN!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Ordering IDs",
    state: "Snowflake 64-bit",
    tone: "ok" as const,
    note: "Phone clocks drift! Never sort chat messages by the sender's device timestamp. Generate 64-bit time-sortable Snowflake IDs (41-bit timestamp + 10-bit machine ID + 12-bit sequence) on the server so messages in every chat stay strictly ordered.",
    anchor: { x: 340, y: 254 },
  },
];

export function ChatSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SIZING_STEPS.length - 1);
  const step = SIZING_STEPS[idx] ?? SIZING_STEPS[0];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 ? "client" : idx === 1 || idx === 5 ? "server" : idx === 2 ? "warn" : idx === 3 ? "cache" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second Chat capacity math: 50M DAU (Daily Active Users), 10M concurrent sockets, 100B messages/day (~1.2M writes/sec), ~10 TB (Terabytes)/day text storage, and 64-bit time-sortable Snowflake IDs.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Chat Scale Math, Socket Fleet &amp; Snowflake IDs</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Chat system capacity sizing: scope, 50M DAU, 100B messages per day, persistent socket math, 10 TB per day storage, and 64-bit Snowflake ID layout">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. 1-to-1 & Group Chat", d: "Instant DMs + group rooms (~500 members)" },
                    { t: "2. Presence & Receipts", d: "Online green dot, typing, ✓ / ✓✓ / Blue ticks" },
                    { t: "3. Offline Push", d: "Wake phones via APNs / FCM when closed" },
                    { t: "4. Multi-Device Sync", d: "Phone + Laptop stay synced via cursor" },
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
                    { t: "Real-Time Latency", d: "< 100 ms delivery for online users" },
                    { t: "Strict Message Order", d: "Replies never appear before questions" },
                    { t: "Zero Lost Messages", d: "Durable write-ahead before ACK ✓" },
                    { t: "Write-Heavy Scale", d: "1.2M+ writes/sec (append-only bursts)" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 50M DAU -> 10M CONCURRENT */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Active Users vs Concurrent Open Connections</text>

                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#1e3568">Total Daily Active</text>
                  <rect x="196" y="66" width="444" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="418" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">50,000,000 DAU (Daily Active Users)</text>

                  <text x="40" y="134" fontSize="10.8" fontWeight="800" fill="#244019">Peak Online (20%)</text>
                  <rect x="196" y="116" width="444" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="196" y="116" width="210" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="301" y="134" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">10M Live Sockets</text>
                  <text x="418" y="134" fontSize="9.4" fontWeight="800" fill="#6b4910">← Held open simultaneously!</text>

                  <rect x="40" y="170" width="288" height="62" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="56" y="193" fontSize="10.6" fontWeight="800" fill="#6b4910">Why Stateful Matters</text>
                  <text x="56" y="212" fontSize="9.2" fontWeight="700" fill="#4f473f">Normal REST drops TCP; Chat keeps 10M open!</text>

                  <rect x="348" y="170" width="292" height="62" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="364" y="193" fontSize="10.6" fontWeight="800" fill="#7b2541">Presence Map Size</text>
                  <text x="364" y="212" fontSize="9.2" fontWeight="700" fill="#4f473f">10M × ~64 B = ~640 MB → fits in 1 Redis box ✓</text>
                </>
              )}

              {/* STEP 3: 100B MSG/DAY */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Write-Heavy Workload: ~100 Billion Messages / Day</text>

                  {/* Throughput wire + dot painted BEFORE cards */}
                  <path d="M 196 102 L 484 102" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 196 102 L 484 102" />
                  </circle>

                  <rect x="40" y="66" width="166" height="72" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="123" y="92" textAnchor="middle" fontSize="13" fontWeight="900" fill="#6b4910">100B / day</text>
                  <text x="123" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">÷ 86,400 sec/day</text>

                  <rect x="256" y="66" width="168" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="92" textAnchor="middle" fontSize="13" fontWeight="900" fill="#244019">~1.2M / sec</text>
                  <text x="340" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Average Writes/sec</text>

                  <rect x="474" y="66" width="166" height="72" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="557" y="92" textAnchor="middle" fontSize="13" fontWeight="900" fill="#a8402f">~3.5M / sec</text>
                  <text x="557" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">3× Peak (Holidays)</text>

                  <rect x="40" y="162" width="600" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="58" y="186" fontSize="10.8" fontWeight="800" fill="#1e3568">Key Architectural Insight: Write-Heavy (~1:1 Read/Write Ratio)</text>
                  <text x="58" y="206" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Unlike URL Shorteners (250:1 reads), chat writes almost as often as it reads → pick an LSM-tree DB (Cassandra / HBase)!
                  </text>
                </>
              )}

              {/* STEP 4: PERSISTENT SOCKETS */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Sizing the WebSocket Gateway Fleet for 10M Live Users</text>

                  <rect x="40" y="62" width="176" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="128" y="88" textAnchor="middle" fontSize="12.6" fontWeight="800" fill="#1e3568">10M Sockets</text>
                  <text x="128" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Concurrent online users</text>

                  <text x="234" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">÷</text>

                  <rect x="252" y="62" width="176" height="62" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="340" y="88" textAnchor="middle" fontSize="12.6" fontWeight="800" fill="#7b2541">500K / Server</text>
                  <text x="340" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">~12 GB RAM (epoll)</text>

                  <text x="446" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="464" y="62" width="176" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="552" y="88" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#244019">20–50 Boxes ✓</text>
                  <text x="552" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Includes 2× HA headroom</text>

                  <rect x="40" y="150" width="290" height="78" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="56" y="174" fontSize="10.6" fontWeight="800" fill="#6b4910">Tune OS File Descriptors</text>
                  <text x="56" y="194" fontSize="9.2" fontWeight="700" fill="#4f473f">Each TCP socket = 1 file descriptor.</text>
                  <text x="56" y="211" fontSize="9.2" fontWeight="700" fill="#6b4910">Raise ulimit + use Linux epoll / kqueue ✓</text>

                  <rect x="350" y="150" width="290" height="78" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="366" y="174" fontSize="10.6" fontWeight="800" fill="#4f3285">Graceful Rolling Deploys</text>
                  <text x="366" y="194" fontSize="9.2" fontWeight="700" fill="#4f473f">Never drop 500K users at once (reconnect storm!).</text>
                  <text x="366" y="211" fontSize="9.2" fontWeight="700" fill="#4f3285">Drain sockets slowly with jittered backoff ✓</text>
                </>
              )}

              {/* STEP 5: STORAGE MATH */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Storage Math: Separate Tiny Text (10 TB/day) from Heavy Media</text>

                  <rect x="40" y="64" width="290" height="84" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="56" y="88" fontSize="11.2" fontWeight="800" fill="#4f3285">Text Messages (Cassandra / HBase)</text>
                  <text x="56" y="108" fontSize="9.5" fontWeight="700" fill="#2a2622">100B msgs/day × ~100 B = ~10 TB/day</text>
                  <text x="56" y="128" fontSize="9.3" fontWeight="800" fill="#4f3285">~3.65 PB/year · Partitioned by channel_id</text>

                  <rect x="350" y="64" width="290" height="84" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="366" y="88" fontSize="11.2" fontWeight="800" fill="#1e3568">Photos &amp; Videos (S3 + CDN)</text>
                  <text x="366" y="108" fontSize="9.5" fontWeight="700" fill="#2a2622">Never store blobs inside the chat DB!</text>
                  <text x="366" y="128" fontSize="9.3" fontWeight="800" fill="#1e3568">Upload via pre-signed URL → send media link ✓</text>

                  <rect x="40" y="168" width="600" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="58" y="192" fontSize="10.6" fontWeight="800" fill="#244019">Primary Key Design: PRIMARY KEY ((channel_id), message_id DESC)</text>
                  <text x="58" y="211" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    Fetching the last 50 messages when opening a chat becomes a single sequential disk read — zero cross-shard scatter!
                  </text>
                </>
              )}

              {/* STEP 6: SNOWFLAKE ORDERING IDS */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="32" rx="11" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.3" />
                  <text x="340" y="38" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                    64-Bit Time-Sortable Snowflake ID — Strict Message Ordering Without Phone Clock Drift
                  </text>

                  {/* 4 bit-field segments */}
                  <rect x="20" y="68" width="52" height="76" rx="11" fill="#f7f4ee" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="46" y="96" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#2a2622">1 bit</text>
                  <text x="46" y="116" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Sign (0)</text>

                  <rect x="82" y="68" width="268" height="76" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="216" y="94" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">41 bits · Server Timestamp (ms)</text>
                  <text x="216" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Naturally sorts messages by time (~69 years)</text>

                  <rect x="360" y="68" width="144" height="76" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="432" y="94" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">10 bits · Node</text>
                  <text x="432" y="114" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">1,024 servers</text>

                  <rect x="514" y="68" width="146" height="76" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="587" y="94" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">12 bits · Seq</text>
                  <text x="587" y="114" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">4,096 / ms / node</text>

                  {/* Bottom takeaway */}
                  <rect x="20" y="164" width="640" height="82" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="40" y="189" fontSize="11" fontWeight="800" fill="#4f3285">Why Not Auto-Increment or Random UUID (Universally Unique Identifier)?</text>
                  <text x="40" y="210" fontSize="9.4" fontWeight="700" fill="#2a2622">
                    • Auto-increment needs a single DB lock (bottleneck at 1.2M writes/sec). Random UUID v4 destroys B-tree/LSM sort order!
                  </text>
                  <text x="40" y="229" fontSize="9.4" fontWeight="800" fill="#244019">
                    • Snowflake IDs generate locally in nanoseconds AND cluster recent chat messages together on disk ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Chat sizing steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Users</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />100B Msg/day</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Live Sockets</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Storage / IDs</span>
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
 * 3. STEP 5 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Basic Poll",
    state: "~2s Lag · Wasteful",
    tone: "bad" as const,
    latency: "~2,000 ms ⚠",
    note: "Naive MVP: clients call HTTP GET /messages every 2 seconds. At 10M users that's 5 million empty requests/sec burning CPU (Central Processing Unit) and phone battery with sluggish 2-second lag!",
    anchor: { x: 260, y: 62 },
  },
  {
    pill: "2 · WebSocket Hub",
    state: "< 50 ms · Stateful",
    tone: "ok" as const,
    latency: "< 50 ms ✓",
    note: "Upgrade to stateful WebSocket Gateways behind an L4 (Layer 4) Load Balancer. Each gateway holds ~500K persistent TCP sockets in RAM so messages push bidirectionally in under 50 ms!",
    anchor: { x: 260, y: 62 },
  },
  {
    pill: "3 · Presence Redis",
    state: "Session Routing",
    tone: "cache" as const,
    latency: "< 50 ms ✓",
    note: "Alice is on Gateway 1, Bob is on Gateway 7 — how does Gateway 1 find Bob? Redis stores user_id → gateway_id + last_heartbeat_ts (~640 MB total for 10M users), routing cross-gateway hops in ~1 ms!",
    anchor: { x: 530, y: 18 },
  },
  {
    pill: "4 · Message DB",
    state: "Durable Inbox",
    tone: "db" as const,
    latency: "< 60 ms ✓",
    note: "Before pushing to Bob, assign a 64-bit Snowflake ID and persist to Cassandra/HBase keyed by (channel_id, message_id DESC). Now history scrolls, search, and multi-device reconnect sync never lose a message.",
    anchor: { x: 530, y: 100 },
  },
  {
    pill: "5 · Offline Push",
    state: "APNs / FCM Wake",
    tone: "warn" as const,
    latency: "Push Banner",
    note: "If Redis says Bob has no active socket, publish the event to a Push Worker that calls APNs (Apple Push Notification service) or FCM (Firebase Cloud Messaging) to wake Bob's locked screen!",
    anchor: { x: 530, y: 254 },
  },
  {
    pill: "6 · Group Fan-Out",
    state: "Kafka / Pub-Sub",
    tone: "info" as const,
    latency: "< 90 ms ✓",
    note: "For group chats (up to ~500 members), publish once to a Message Queue (Kafka / Redis Pub-Sub). Fan-out workers look up group member gateways in Redis, deliver to online sockets, and push-notify offline members!",
    anchor: { x: 80, y: 62 },
  },
];

export function ChatArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ARCH_STEPS.length - 1);
  const step = ARCH_STEPS[idx] ?? ARCH_STEPS[0];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const isPoll = idx === 0;
  const hasWs = idx >= 1;
  const hasRedis = idx >= 2;
  const hasDb = idx >= 3;
  const hasPush = idx >= 4;
  const hasGroup = idx >= 5;

  const badgeTone =
    idx === 0 ? "bad" : idx === 1 ? "server" : idx === 2 ? "cache" : idx === 3 ? "db" : idx === 4 ? "warn" : "client";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch the Chat architecture evolve from wasteful HTTP polling to persistent WebSocket Gateways, Redis Presence routing, durable Cassandra/HBase storage, offline APNs/FCM push, and group fan-out.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Real-Time Chat Architecture Evolution</span>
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
            <svg className={s.svg} viewBox="0 0 680 272" role="img" aria-label="Chat system architecture evolving from HTTP polling to WebSocket Gateways, Redis Presence, Message DB, Offline Push, and Group Fan-Out">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE node cards */}
              <path
                d="M 142 132 L 194 132"
                stroke={isPoll ? "#a8402f" : "#244019"}
                strokeWidth="2.4"
                strokeDasharray={isPoll ? "4 3" : undefined}
                fill="none"
              />
              {/* Gateway -> Top-Right: Redis Presence */}
              <path
                d="M 326 106 L 368 106 L 368 51 L 404 51"
                stroke={hasRedis ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasRedis ? "2.3" : "1.4"}
                strokeDasharray={hasRedis ? undefined : "4 4"}
                fill="none"
              />
              {/* Gateway -> Middle-Right: Message DB */}
              <path
                d="M 326 132 L 404 132"
                stroke={hasDb ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasDb ? "2.3" : "1.4"}
                strokeDasharray={hasDb ? undefined : "4 4"}
                fill="none"
              />
              {/* Gateway -> Bottom-Right: Offline Push / Fan-Out */}
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={hasPush ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasPush ? "2.3" : "1.4"}
                strokeDasharray={hasPush ? undefined : "4 4"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={isPoll ? "#a8402f" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur={isPoll ? "2.4s" : "1.1s"} repeatCount="indefinite" path="M 142 132 L 194 132" />
              </circle>
              {hasRedis && (
                <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 326 106 L 368 106 L 368 51 L 404 51" />
                </circle>
              )}
              {hasDb && (
                <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {hasPush && (
                <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Mobile / Web Clients */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={hasGroup ? "#e2f2d7" : "#dfebf9"}
                stroke={hasGroup ? "#244019" : "#2a2622"}
                strokeWidth={hasGroup ? "2.2" : "1.8"}
              />
              <image href="/icons/chat/live-socket.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasGroup ? "#244019" : "#1e3568"}>
                {hasGroup ? "1-to-1 & Groups" : "Alice & Bob"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke={hasGroup ? "#244019" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={isPoll ? "#a8402f" : "#244019"}>
                {isPoll ? "Poll every 2s" : hasGroup ? "500-user Fan-Out" : "Open WebSocket"}
              </text>

              {/* Center: WebSocket Gateway Hub */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                {hasWs ? "WS Gateways" : "HTTP Server"}
              </text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill={isPoll ? "#fce0dc" : "#e2f2d7"} stroke={isPoll ? "#a8402f" : "#244019"} strokeWidth="1.3" />
              <text x="260" y="179" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={isPoll ? "#a8402f" : "#244019"}>
                {step.latency}
              </text>

              {/* Top-Right: Redis Presence & Routing */}
              <g opacity={hasRedis ? 1 : 0.34}>
                <rect x="404" y="18" width="258" height="66" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth={idx === 2 ? "2.3" : "1.6"} />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#7b2541">Redis Presence &amp; Routing</text>
                <text x="420" y="60" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  user_id → gateway_id · TTL heartbeat (30s)
                </text>
              </g>

              {/* Middle-Right: Message DB (Cassandra / HBase) */}
              <g opacity={hasDb ? 1 : 0.34}>
                <rect x="404" y="98" width="258" height="66" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 3 ? "2.3" : "1.6"} />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#4f3285">Message DB (Cassandra / HBase)</text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  PK (channel_id, snowflake_id) · 10 TB/day ✓
                </text>
              </g>

              {/* Bottom-Right: Offline Push & Group Fan-Out */}
              <g opacity={hasPush ? 1 : 0.34}>
                <rect x="404" y="178" width="258" height="74" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth={idx === 4 || idx === 5 ? "2.3" : "1.6"} />
                <text x="420" y="201" fontSize="11.2" fontWeight="800" fill="#6b4910">
                  {hasGroup ? "Kafka Fan-Out + Offline Push" : "Offline Push (APNs / FCM)"}
                </text>
                <rect x="420" y="212" width="108" height="28" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                <text x="474" y="230" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">APNs / FCM</text>
                <rect x="536" y="212" width="110" height="28" rx="8" fill="#fff" stroke={hasGroup ? "#244019" : "#b7852b"} strokeWidth="1.2" />
                <text x="591" y="230" textAnchor="middle" fontSize="9.1" fontWeight="800" fill={hasGroup ? "#244019" : "#6b4910"}>
                  {hasGroup ? "Group Fan-Out ✓" : "Wake Phone"}
                </text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Chat architecture steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />WebSockets (&lt; 50 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Presence</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Message DB</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Push / Fan-Out</span>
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
    pill: "1/4 · 1-to-1 vs Group",
    state: "Fan-out limit",
    tone: "info" as const,
    title: "1/4 · 1-to-1 vs Group Fan-Out",
    sub: "Direct hop vs message queue fan-out",
    points: [
      "1-to-1: 1 Redis lookup → direct gateway hop",
      "Small groups (≤ 500): Fan-out on write via Kafka",
      "Giant channels (100K+): Store once, pull on open",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "For 1-to-1 chats, Gateway A forwards straight to Gateway B. For normal groups (up to ~500 members), fan-out on write via Kafka pushes to every online member fast. For 100K-member Discord/Slack channels, never fan-out 100K writes — store once in the channel table and let active viewers subscribe!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Ordered IDs",
    state: "Snowflake per chat",
    tone: "ok" as const,
    title: "2/4 · Strict Message Ordering",
    sub: "Never trust client phone clocks",
    points: [
      "User phone clocks drift by seconds or minutes",
      "Assign 64-bit Snowflake ID on the server",
      "Per-channel sequence guarantees strict order",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "If Alice's phone clock is 5 seconds ahead of Bob's, sorting by client timestamp puts Bob's reply ABOVE Alice's question! Always stamp messages on the server with a time-sortable Snowflake ID (or per-channel sequence number) so every device renders the exact same order.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Presence Heartbeat",
    state: "Avoid flapping",
    tone: "warn" as const,
    title: "3/4 · Presence & Heartbeats",
    sub: "Green dot without broadcast storms",
    points: [
      "Client pings heartbeat every 5–10s → Redis TTL 30s",
      "Grace window prevents flicker on subway drops",
      "Query presence on-demand (don't broadcast to 10K)",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Broadcasting 'Alice is Online!' to 5,000 contacts every time she unlocks her phone causes a presence storm. Instead, refresh a 30-second TTL (Time To Live) key in Redis via heartbeats, and only subscribe to presence for friends currently visible on screen!",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Sync Across Devices",
    state: "Cursor per device",
    tone: "db" as const,
    title: "4/4 · Multi-Device Sync",
    sub: "Phone + Laptop stay in lockstep",
    points: [
      "Each device stores its own last_seen_msg_id cursor",
      "Reconnect sends GET /sync?after=cursor",
      "Read receipt on laptop clears badge on phone ✓",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "A user often runs WhatsApp or Slack on both Phone and Laptop. Store a separate session mapping per device_id in Redis (so live messages push to all active devices) and keep a per-device last_seen_msg_id cursor so any offline device catches up cleanly on reconnect.",
    anchor: { x: 505, y: 256 },
  },
];

export function ChatTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TRADEOFF_STEPS.length - 1);
  const step = TRADEOFF_STEPS[idx] ?? TRADEOFF_STEPS[0];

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
          Master the 4 classic Chat follow-ups interviewers love: 1-to-1 vs Group fan-out, server-side Snowflake ordering, Presence heartbeats without storms, and multi-device cursor sync.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Real-Time Chat Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Chat trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing 1-to-1 vs Group fan-out, Ordered IDs, Presence Heartbeat, and Sync Across Devices">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {TRADEOFF_STEPS.map((card, i) => {
                const active = idx === i;
                const pos = coords[i] ?? coords[0];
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
 * 5. STEP 7 — CHOOSE THE RIGHT CHAT PROFILE (moments: 4)
 * ========================================================================== */

const CHAT_CHOOSE_CASES = [
  {
    id: "dm",
    title: "1 · DM App (WhatsApp)",
    signal: "Private 1-to-1 + small family groups, mobile-first, offline-heavy",
    winner: "ws" as const,
    winnerTone: "server" as const,
    winnerLabel: "WS + Inbox + Push",
    winnerTools: "WebSocket · Redis · APNs/FCM",
    why: "Direct 1-to-1 routing through Redis Presence + durable inbox queue + mobile Push Notifications gives < 50 ms live delivery and zero lost texts on spotty cellular networks.",
    switchLater: "Add End-to-End Encryption (Signal Protocol) so servers route encrypted blobs and can drop messages once delivered.",
    wsNote: "Winner! Direct hop + durable inbox + APNs/FCM",
    slackNote: "Extra workspace/thread indexing not needed for DMs",
    pullNote: "Too slow for live 1-to-1 typing & read ticks",
  },
  {
    id: "slack",
    title: "2 · Team Slack",
    signal: "Workspaces, channels, threads, full-text search & multi-device sync",
    winner: "slack" as const,
    winnerTone: "client" as const,
    winnerLabel: "Channel Store + Sync",
    winnerTools: "Channel DB · Kafka · Search Index",
    why: "Store messages permanently per channel_id, fan out to workspace members via Kafka, index asynchronously into Elasticsearch, and sync desktop + mobile with per-channel read cursors.",
    switchLater: "Partition mega-enterprise workspaces onto dedicated shards so one noisy company never slows down others.",
    wsNote: "Needs permanent channel history + thread search",
    slackNote: "Winner! Channel-first DB + Kafka fan-out + search",
    pullNote: "Misses live typing & unread badge updates",
  },
  {
    id: "widget",
    title: "3 · Support Widget",
    signal: "Lightweight website help chat — short sessions, simple ops",
    winner: "ws" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Managed WS / SSE",
    winnerTools: "SSE / WebSocket · Postgres · Queue",
    why: "Traffic is tiny compared to WhatsApp, so a single Postgres DB + SSE (Server-Sent Events) or managed WebSocket service (Ably/Pusher) ships in days with zero custom socket-fleet ops!",
    switchLater: "Migrate to a self-hosted WebSocket gateway cluster + Cassandra only if concurrent users cross ~100K.",
    wsNote: "Winner! Lightweight SSE/WS + Postgres — ship fast",
    slackNote: "Over-engineered for simple 1-agent support chats",
    pullNote: "Polling adds lag when customers wait for an agent",
  },
  {
    id: "giant",
    title: "4 · Giant Channel (100K+)",
    signal: "Twitch live stream or 200K-member Discord announcement room",
    winner: "pull" as const,
    winnerTone: "db" as const,
    winnerLabel: "Hybrid Pull + Edge",
    winnerTools: "Store Once · Edge Pub-Sub · Sample",
    why: "Never write 200K inbox copies per message! Store once in the channel log, stream live via hierarchical Edge Pub-Sub servers only to active viewers, and let offline users pull history when they open the channel.",
    switchLater: "Add slow-mode rate limiting (1 msg / 5s per viewer) so viral events never overwhelm client rendering.",
    wsNote: "Fan-out on write melts at 200K members!",
    slackNote: "Per-member inbox copies explode write QPS",
    pullNote: "Winner! Store once + edge stream for active viewers",
  },
] as const;

export function ChatChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHAT_CHOOSE_CASES.length - 1);
  const c = CHAT_CHOOSE_CASES[idx] ?? CHAT_CHOOSE_CASES[0];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "ws",
      label: "WebSocket + Direct Inbox + Push",
      icon: "/icons/chat/live-socket.jpg",
      y: 18,
      note: c.wsNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "ws",
    },
    {
      key: "slack",
      label: "Channel DB + Kafka Fan-Out + Search",
      icon: "/icons/chat/speech-bubble.jpg",
      y: 74,
      note: c.slackNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "slack",
    },
    {
      key: "pull",
      label: "Store Once + Edge Stream (Pull-On-Open)",
      icon: "/icons/notifications/megaphone-fanout.jpg",
      y: 130,
      note: c.pullNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "pull",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Chat products — DM App, Team Slack, Support Widget, and Giant 100K+ Channel — to the right messaging architecture in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {CHAT_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning chat architecture comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">{c.title}</text>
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
              <text x="360" y={lane.y + 20} fontSize="10.3" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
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
    say: "Point at the Chat Hub: Start with sizing (50M DAU, 10M live sockets, 100B messages/day = ~1.2M writes/sec, ~10 TB/day text), then walk the 3 branches — Live WebSockets & Redis Presence, Durable Inbox & Snowflake Ordering, and Offline Push + Group Fan-Out.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Offline Users",
    say: "Point at Branch 3 (Offline Push & Sync): Every message writes to Cassandra/HBase first so nothing is ever lost. When Redis Presence shows no open socket, a Push Worker calls APNs/FCM to wake the phone; on reconnect, the client sends its last_seen_msg_id cursor to pull missed messages cleanly.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q2 · Message Order",
    say: "Point at Branch 2 (Durable Inbox & Order): Never trust client phone clocks because they drift! The server assigns a 64-bit time-sortable Snowflake ID (41-bit ms timestamp + 10-bit node + 12-bit sequence) and keys Cassandra by (channel_id, message_id DESC) for strict order and fast history reads.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · 10M Sockets",
    say: "Point at Branch 1 (Live Sockets & Presence): One tuned Linux WebSocket Gateway holds ~500K open TCP sockets in ~12 GB of RAM using epoll, so 10M live users need only ~20–50 gateways. Redis stores user_id → gateway_id (~640 MB total) with 30s heartbeat TTLs for instant cross-gateway routing.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q4 · Group Fan-Out",
    say: "Point below Branch 3 wire: For normal groups (≤ 500 members), publish once to Kafka so fan-out workers look up member gateways in Redis and push to online sockets + APNs/FCM for offline users. For giant 100K+ channels, store once and stream only to active viewers (pull-on-open).",
    anchor: { x: 266, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What happens when the recipient is offline or on airplane mode?",
    a: "Persist to Cassandra/HBase first, trigger APNs/FCM push notification, and let the client catch up via GET /sync?after=last_seen_msg_id on reconnect.",
  },
  {
    tab: 2,
    q: "Q2 · How do you keep chat messages in strict order across devices?",
    a: "Ignore drifting phone clocks — generate 64-bit time-sortable Snowflake IDs on the server and cluster rows by PRIMARY KEY ((channel_id), message_id DESC).",
  },
  {
    tab: 3,
    q: "Q3 · How do you hold 10 million concurrent open WebSocket connections?",
    a: "Run 20–50 tuned Linux WebSocket Gateways (~500K sockets each via epoll), track user_id → gateway_id in Redis (~640 MB), and drain sockets slowly on deploys.",
  },
  {
    tab: 4,
    q: "Q4 · How do group chats scale without melting the database?",
    a: "Use Kafka fan-out-on-write for small groups (≤ 500 members), and switch to store-once + edge pub-sub / pull-on-open for giant 100K+ channels.",
  },
] as const;

const PITCH_30S =
  "A real-time Chat System like WhatsApp or Slack is write-heavy and connection-heavy: 50M DAU (Daily Active Users), ~10M concurrent open sockets, and ~100B messages/day (~1.2M writes/sec, ~10 TB/day of text). Clients hold persistent bidirectional WebSockets to a fleet of 20–50 stateful Linux Chat Gateways (~500K sockets each), while Redis maps user_id to gateway_id with 30-second heartbeat TTLs (Time To Live) for sub-50 ms cross-gateway routing. Every message receives a server-side 64-bit time-sortable Snowflake ID to prevent phone clock drift and writes durably to an LSM-tree store like Cassandra/HBase keyed by (channel_id, message_id DESC), with media offloaded to S3 + CDN. Offline users receive APNs/FCM push notifications and catch up via a per-device last_seen_msg_id cursor, while group chats fan out via Kafka up to ~500 members and switch to store-once pull-on-open for giant channels.";

const MEMORY_PILLS = [
  "50M DAU · 10M Live Sockets · 100B Msg/day",
  "WebSockets (< 50 ms) · 500K Sockets/Box",
  "Redis Presence: user_id → gateway_id (TTL 30s)",
  "Cassandra/HBase: PK (channel_id, snowflake_id)",
  "Offline: Durable Write → APNs/FCM → Cursor Sync",
  "Groups ≤ 500: Kafka Fan-Out · 100K+: Pull-On-Open",
];

export function ChatInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), INTERVIEW_TABS.length - 1);
  const tab = INTERVIEW_TABS[idx] ?? INTERVIEW_TABS[0];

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

  const showSockets = idx === 0 || idx === 3;
  const showInbox = idx === 0 || idx === 2;
  const showOffline = idx === 0 || idx === 1 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Chat whiteboard: connect the core Chat Service to Live Sockets &amp; Presence, Durable Inbox &amp; Snowflake Ordering, and Offline Push + Group Fan-Out.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Chat Service hub to Live Sockets and Presence, Durable Inbox and Snowflake Ordering, and Offline Push and Group Fan-Out">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Chat Service Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/chat/live-socket.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Chat Service</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">50M DAU · 100B/day</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showSockets ? "#7b2541" : "#d6cfc4"} strokeWidth={showSockets ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showInbox ? "#4f3285" : "#d6cfc4"} strokeWidth={showInbox ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showOffline ? "#244019" : "#d6cfc4"}
            strokeWidth={showOffline ? "2.4" : "1.5"}
            strokeDasharray={idx === 1 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showSockets && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showInbox && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showOffline && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Group Fan-Out badge on Branch 3 wire (anchor sits cleanly ABOVE at y=192) */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="140" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                ≤500 Push · 100K+ Pull
              </text>
            </g>
          )}

          {/* Branch 1: Live Sockets & Presence */}
          <g opacity={showSockets ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 3 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/chat/live-socket.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#7b2541">1 · Live Sockets &amp; Presence</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">10M TCP · 20–50 GWs · Redis Map</text>
          </g>

          {/* Branch 2: Durable Inbox & Order */}
          <g opacity={showInbox ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 2 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/chat/speech-bubble.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#4f3285">2 · Durable Inbox &amp; Order</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">Cassandra/HBase · Snowflake 64-bit</text>
          </g>

          {/* Branch 3: Offline Push & Group Fan-Out */}
          <g opacity={showOffline ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 1 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/notifications/bell-alert.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Offline Push &amp; Fan-Out</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">APNs/FCM · Sync Cursor · Kafka</text>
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
          <small>Step 1 · Size Sockets &amp; Writes</small>
          <span>State 50M DAU, 10M live sockets (20–50 GWs), 1.2M writes/sec, and 10 TB/day text.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Live vs Durable</small>
          <span>WebSockets + Redis Presence for &lt; 50 ms live push; Cassandra + Snowflake IDs for durable order.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Edge Cases</small>
          <span>Cover offline APNs/FCM push, multi-device cursor sync, heartbeat TTLs, and group fan-out limits.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Because chat is write-heavy and connection-heavy, I hold 10M persistent WebSockets across ~20–50 stateful gateways mapped in Redis Presence, persist every message with a server-side 64-bit Snowflake ID in Cassandra/HBase before pushing, and use APNs/FCM + per-device cursors for offline sync.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will have every phone poll an HTTP endpoint every 2 seconds, sort messages by the sender&apos;s device clock, and store photos directly inside a single SQL table.&rdquo;
        </div>
      </div>
    </div>
  );
}
