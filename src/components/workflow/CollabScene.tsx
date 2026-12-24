"use client";

/*
 * Bespoke white-stage visual scenes for Collaborative Editor (Docs):
 *   0. CollabIntroScene     (col-intro, moments: 4)        — End-user intro: The Pain, Type Together, Auto Merge, Same Final Doc
 *   1. CollabPillarsScene   (col-pillars, moments: 2)      — Live Edit Sync (WebSockets) vs Conflict-Free Merge (OT / CRDT)
 *   2. CollabSizingScene    (col-sizing, moments: 6)       — Scope, 10M DAU, Keystroke Rate, Edit Log Size, Snapshots, Room Fan-Out
 *   3. CollabArchScene      (col-architecture, moments: 6) — Naive Lock, WebSocket Rooms, OT/CRDT Engine, Append-Only Op Log, Periodic Snapshots, Offline Re-Sync
 *   4. CollabTradeoffsScene (col-tradeoffs, moments: 4)    — OT vs CRDT, P2P vs Central Server, Memory Tombstones, Presence Ephemeral
 *   5. CollabChooseScene    (col-choose, moments: 4)       — Google Docs Web, Offline Notes App, Figma Canvas, Small Form Co-Edit
 *   6. CollabInterviewScene (col-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./CollabScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A COLLABORATIVE EDITOR? (Side-by-Side Live Shared Doc)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Type Together", "3 · Auto Merge", "4 · Same Final Doc"] as const;

export function CollabIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [titleEdited, setTitleEdited] = useState(false);
  const [bulletAdded, setBulletAdded] = useState(false);
  const [highlighted, setHighlighted] = useState(false);

  const isPain = step === 0;
  const isTyping = step === 1;
  const isMerging = step === 2;
  const isFinal = step === 3;
  const focusTablet = step === 2;

  const mayaTitle = titleEdited ? "Big Launch Announcement!" : "Launch Announcement";
  const leoTitle = isPain ? "Launch Announcement (Old)" : mayaTitle;

  const mayaHasHighlight = !isPain && highlighted;
  const leoHasHighlight = highlighted;

  const mayaBulletVisible = bulletAdded;
  const leoBulletVisible = !isPain && bulletAdded;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          Watch <b>Maya&apos;s Laptop</b> and <b>Leo&apos;s Tablet</b> edit the exact same note side by side — try the quick-edit buttons to see how live cursors and instant merge replace overwritten file copies!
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

        <div className={s.dualDocGrid}>
          {/* LEFT: Maya's Laptop — Shared Document Window */}
          <div
            className={s.laptopDevice}
            data-focus={!focusTablet}
            data-point-now={!focusTablet ? "" : undefined}
            data-point-under={!focusTablet ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step)}
          >
            <div className={s.docWindowScreen}>
              {/* App Header (no generic browser bar) */}
              <div className={s.docAppHeader} data-owner="maya">
                <div className={s.docAppTitleWrap}>
                  <span className={s.docAppGlyph} aria-hidden="true">📄</span>
                  <div className={s.docAppMeta}>
                    <b>Maya&apos;s Laptop</b>
                    <small>{isPain ? "Report_v3_FINAL2.docx" : "Shared Note · Live"}</small>
                  </div>
                </div>
                <div className={s.docPresenceGroup}>
                  <div className={s.avatarStack} aria-hidden="true">
                    <span className={s.avatarChip} data-user="maya">M</span>
                    {!isPain && <span className={s.avatarChip} data-user="leo">L</span>}
                  </div>
                  <span
                    className={s.docStatusPill}
                    data-tone={isPain ? "bad" : isMerging ? "warn" : isFinal ? "ok" : "live"}
                  >
                    {isPain ? "Local copy" : isTyping ? "2 online" : isMerging ? "Merging" : "Saved ✓"}
                  </span>
                </div>
              </div>

              {/* Interactive Quick-Edit Toolbar */}
              <div className={s.docToolbar}>
                <span className={s.toolbarLabel}>Try edit:</span>
                <button
                  type="button"
                  className={s.quickEditBtn}
                  aria-pressed={titleEdited}
                  onClick={(e) => {
                    e.stopPropagation();
                    setTitleEdited((v) => !v);
                  }}
                >
                  Edit title
                </button>
                <button
                  type="button"
                  className={s.quickEditBtn}
                  aria-pressed={bulletAdded}
                  onClick={(e) => {
                    e.stopPropagation();
                    setBulletAdded((v) => !v);
                  }}
                >
                  Add bullet
                </button>
                <button
                  type="button"
                  className={s.quickEditBtn}
                  aria-pressed={highlighted}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHighlighted((v) => !v);
                  }}
                >
                  Highlight
                </button>
              </div>

              {/* Live Document Paper */}
              <div className={s.docPaper} data-pain={isPain} data-synced={isFinal}>
                {isPain && (
                  <div className={s.conflictBanner}>
                    <span>⚠ Saved copy overwritten!</span>
                    <small>Emailed file misses Leo&apos;s fixes</small>
                  </div>
                )}

                {isMerging && (
                  <div className={s.mergeBanner}>
                    <span>↻ Auto-merging both edits live</span>
                    <small>Zero popups</small>
                  </div>
                )}

                {isFinal && (
                  <div className={s.syncedBanner}>
                    <span>✓ Auto-saved · Matches Leo&apos;s Tablet</span>
                  </div>
                )}

                <div className={s.noteTitle}>{mayaTitle}</div>

                <div className={s.noteParagraph}>
                  {isPain ? (
                    <>
                      <span>Go live on </span>
                      <span className={s.mayaEditText}>Monday 9 AM</span>
                      <span> for all teams.</span>
                    </>
                  ) : isTyping ? (
                    <>
                      <span>Go live: </span>
                      <span className={s.mayaEditText}>
                        {mayaHasHighlight ? <mark className={s.noteHighlight}>Monday</mark> : "Monday"}
                      </span>
                      <span className={s.liveCursor} data-user="maya">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Maya</span>
                      </span>
                      <span> </span>
                      <span className={s.leoEditText}>
                        {mayaHasHighlight ? <mark className={s.noteHighlight}>9 AM</mark> : "9 AM"}
                      </span>
                      <span className={s.liveCursor} data-user="leo">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Leo</span>
                      </span>
                    </>
                  ) : isMerging ? (
                    <>
                      <span className={s.mayaEditText}>Big </span>
                      <span className={s.liveCursor} data-user="maya">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Maya</span>
                      </span>
                      <span>launch on </span>
                      <span className={mayaHasHighlight ? s.noteHighlight : undefined}>Monday 9 AM</span>
                      <span className={s.leoEditText}> — All Ready!</span>
                      <span className={s.liveCursor} data-user="leo">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Leo</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span>Big launch on </span>
                      <span className={mayaHasHighlight ? s.noteHighlight : s.mergedWord}>Monday 9 AM</span>
                      <span> — All Ready! ✓</span>
                    </>
                  )}
                </div>

                <ul className={s.noteList}>
                  <li>Share one live link with the team</li>
                  {mayaBulletVisible && (
                    <li className={s.addedBullet} data-user="maya">
                      Live demo walkthrough at 3 PM
                    </li>
                  )}
                </ul>
              </div>

              {/* Bottom Action / Status Bar */}
              <div className={s.docFooterBar}>
                {isPain ? (
                  <button
                    type="button"
                    className={s.primaryCtaBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick?.(1);
                    }}
                  >
                    Open 1 Shared Live Link →
                  </button>
                ) : isFinal ? (
                  <div className={s.footerSyncedRow}>
                    <span className={s.historyChip}>History: 12 edits saved</span>
                    <button
                      type="button"
                      className={s.replayBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPick?.(0);
                      }}
                    >
                      Replay ↺
                    </button>
                  </div>
                ) : (
                  <div className={s.cursorLegendRow}>
                    <span className={s.legendPill} data-user="maya">● Maya (blue)</span>
                    <span className={s.legendPill} data-user="leo">● Leo (amber)</span>
                  </div>
                )}
              </div>
            </div>
            <div className={s.laptopBase} aria-hidden="true" />
          </div>

          {/* MIDDLE: Live Sync Bridge */}
          <div className={s.syncBridge} aria-hidden="true">
            <span
              className={s.syncPill}
              data-tone={isPain ? "pain" : isMerging ? "merge" : isFinal ? "ok" : "live"}
            >
              {isPain ? "No sync" : isTyping ? "Live ↔" : isMerging ? "Merge" : "Synced"}
            </span>

            <svg width="54" height="44" viewBox="0 0 54 44" className={s.syncSvg}>
              {isPain ? (
                <>
                  <path d="M 4 22 L 20 22" stroke="#c96f62" strokeWidth="2.2" strokeDasharray="3 3" fill="none" />
                  <path d="M 34 22 L 50 22" stroke="#c96f62" strokeWidth="2.2" strokeDasharray="3 3" fill="none" />
                  <circle cx="27" cy="22" r="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="27" y="25.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">✕</text>
                </>
              ) : (
                <>
                  {/* Top stream: Maya -> Leo (blue) */}
                  <path
                    d="M 4 14 L 50 14"
                    stroke={isFinal ? "#244019" : "#1e3568"}
                    strokeWidth="2"
                    strokeDasharray={isFinal ? undefined : "4 3"}
                    fill="none"
                  />
                  {/* Bottom stream: Leo -> Maya (amber) */}
                  <path
                    d="M 50 30 L 4 30"
                    stroke={isFinal ? "#244019" : "#b7852b"}
                    strokeWidth="2"
                    strokeDasharray={isFinal ? undefined : "4 3"}
                    fill="none"
                  />
                  <circle r="3.6" fill={isFinal ? "#244019" : "#1e3568"} stroke="#fff" strokeWidth="1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 4 14 L 50 14" />
                  </circle>
                  <circle r="3.6" fill={isFinal ? "#244019" : "#b7852b"} stroke="#fff" strokeWidth="1">
                    <animateMotion dur="1.4s" begin="-0.7s" repeatCount="indefinite" path="M 50 30 L 4 30" />
                  </circle>
                  {isMerging && (
                    <rect
                      x="21"
                      y="16"
                      width="12"
                      height="12"
                      rx="3"
                      fill="#fff3d6"
                      stroke="#6b4910"
                      strokeWidth="1.4"
                      transform="rotate(45 27 22)"
                    />
                  )}
                </>
              )}
            </svg>

            <span className={s.syncSubPill}>
              {isPain ? "2 copies" : isTyping ? "Char-by-char" : isMerging ? "Zero loss" : "100% same"}
            </span>
          </div>

          {/* RIGHT: Leo's Tablet — Shared Document Window */}
          <div
            className={s.tabletDevice}
            data-focus={focusTablet}
            data-point-now={focusTablet ? "" : undefined}
            data-point-under={focusTablet ? "" : undefined}
            onClick={() => onPick?.(step < 3 ? step + 1 : 3)}
          >
            <div className={s.tabletCam} aria-hidden="true" />
            <div className={s.docWindowScreen}>
              <div className={s.docAppHeader} data-owner="leo">
                <div className={s.docAppTitleWrap}>
                  <span className={s.docAppGlyph} aria-hidden="true">📝</span>
                  <div className={s.docAppMeta}>
                    <b>Leo&apos;s Tablet</b>
                    <small>{isPain ? "Report_v3_FINAL_new.docx" : "Shared Note · Live"}</small>
                  </div>
                </div>
                <div className={s.docPresenceGroup}>
                  <span
                    className={s.docStatusPill}
                    data-tone={isPain ? "bad" : isMerging ? "warn" : isFinal ? "ok" : "amber"}
                  >
                    {isPain ? "Outdated" : isTyping ? "Typing…" : isMerging ? "Merged ✓" : "Synced ✓"}
                  </span>
                </div>
              </div>

              {/* Leo's Quick Action Strip */}
              <div className={s.docToolbar} data-owner="leo">
                <span className={s.toolbarLabel}>Leo&apos;s view:</span>
                <button
                  type="button"
                  className={s.quickEditBtn}
                  data-user="leo"
                  aria-pressed={highlighted}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHighlighted((v) => !v);
                  }}
                >
                  Highlight date
                </button>
                <span className={s.syncHintText}>
                  {isPain
                    ? titleEdited || bulletAdded
                      ? "Missed Maya's edit!"
                      : "Separate file"
                    : "Mirrors instantly"}
                </span>
              </div>

              {/* Leo's Live Document Paper */}
              <div className={s.docPaper} data-pain={isPain} data-synced={isFinal}>
                {isPain && (
                  <div className={s.conflictBanner}>
                    <span>⚠ Saved copy overwritten!</span>
                    <small>Different date · Maya&apos;s text lost</small>
                  </div>
                )}

                {isMerging && (
                  <div className={s.mergeBanner}>
                    <span>✓ Shifted cleanly · Both kept</span>
                  </div>
                )}

                {isFinal && (
                  <div className={s.syncedBanner}>
                    <span>✓ Exact match with Maya&apos;s Laptop</span>
                  </div>
                )}

                <div className={s.noteTitle}>{leoTitle}</div>

                <div className={s.noteParagraph}>
                  {isPain ? (
                    <>
                      <span>Go live on </span>
                      <span className={s.conflictWord}>
                        {leoHasHighlight ? <mark className={s.noteHighlight}>Tuesday 2 PM</mark> : "Tuesday 2 PM"}
                      </span>
                      <span> for all teams.</span>
                    </>
                  ) : isTyping ? (
                    <>
                      <span>Go live: </span>
                      <span className={s.mayaEditText}>
                        {leoHasHighlight ? <mark className={s.noteHighlight}>Monday</mark> : "Monday"}
                      </span>
                      <span className={s.liveCursor} data-user="maya">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Maya</span>
                      </span>
                      <span> </span>
                      <span className={s.leoEditText}>
                        {leoHasHighlight ? <mark className={s.noteHighlight}>9 AM</mark> : "9 AM"}
                      </span>
                      <span className={s.liveCursor} data-user="leo">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Leo</span>
                      </span>
                    </>
                  ) : isMerging ? (
                    <>
                      <span className={s.mayaEditText}>Big </span>
                      <span className={s.liveCursor} data-user="maya">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Maya</span>
                      </span>
                      <span>launch on </span>
                      <span className={leoHasHighlight ? s.noteHighlight : undefined}>Monday 9 AM</span>
                      <span className={s.leoEditText}> — All Ready!</span>
                      <span className={s.liveCursor} data-user="leo">
                        <span className={s.cursorBar} />
                        <span className={s.cursorTag}>Leo</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span>Big launch on </span>
                      <span className={leoHasHighlight ? s.noteHighlight : s.mergedWord}>Monday 9 AM</span>
                      <span> — All Ready! ✓</span>
                    </>
                  )}
                </div>

                <ul className={s.noteList}>
                  <li>{isPain ? "Email updated attachment back" : "Share one live link with the team"}</li>
                  {leoBulletVisible && (
                    <li className={s.addedBullet} data-user="maya">
                      Live demo walkthrough at 3 PM
                    </li>
                  )}
                </ul>
              </div>

              <div className={s.docFooterBar}>
                {isPain ? (
                  <span className={s.painFooterNote}>
                    ⚠ Two conflicting copies — whose edits win?
                  </span>
                ) : isTyping ? (
                  <button
                    type="button"
                    className={s.primaryCtaBtn}
                    data-tone="amber"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick?.(2);
                    }}
                  >
                    Type at Same Second →
                  </button>
                ) : isMerging ? (
                  <button
                    type="button"
                    className={s.primaryCtaBtn}
                    data-tone="ok"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick?.(3);
                    }}
                  >
                    See Same Final Doc ✓
                  </button>
                ) : (
                  <span className={s.okFooterNote}>
                    ✓ Zero lost edits · Every character matches
                  </span>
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
              <span className={s.introBenefitPill}>Zero lost edits</span>
              <span className={s.introBenefitPill}>Live cursors</span>
              <span className={s.introBenefitPill}>Works offline</span>
              <span className={s.introBenefitPill}>Version history</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Google Docs</span>
              <span className={s.introAppPill}>Notion</span>
              <span className={s.introAppPill}>Figma</span>
              <span className={s.introAppPill}>Overleaf</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the magic users see! Ready to peek under the hood?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS: LIVE EDIT SYNC vs CONFLICT-FREE MERGE (2)
 * ========================================================================== */

const COLLAB_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Live Edit Sync (WebSockets)",
    icon: "/icons/collab/collab-doc.jpg",
    badge: "WSS Room",
    meta: "Send tiny keystroke operations over a persistent WebSocket instead of saving whole files over HTTP",
    heading: "Live Edit Sync (WebSockets) — At a glance",
    tag: "< 100 ms · Bi-directional",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like an open phone call between co-authors instead of mailing full paper drafts back and forth every 5 seconds.",
      },
      {
        label: "What happens",
        text: "Each browser opens a persistent WebSocket to a Document Room server and streams small deltas like insert('L', pos=11) instead of the entire 50 KB file.",
      },
      {
        label: "Latency & batching",
        text: "Keystrokes are batched every ~50–100 ms (milliseconds) so typing feels instant (< 100 ms remote render) without flooding the network.",
      },
      {
        label: "Sticky room routing",
        text: "Load Balancer routes everyone editing doc_42 to the same gateway cluster (or fans out via Redis Pub/Sub) so ordering stays fast.",
      },
    ],
    pro: "Sub-100 ms keystroke fan-out with tiny ~50-byte operation payloads instead of megabyte full-document uploads.",
    con: "Stateful WebSocket connections require sticky routing, heartbeats, and clean reconnect handling when Wi-Fi drops.",
  },
  {
    id: "server" as const,
    title: "2 · Conflict-Free Merge (OT / CRDT)",
    icon: "/icons/collab/crdt-merge.jpg",
    badge: "Convergence",
    meta: "Guarantee every editor lands on the exact same character-for-character document even after simultaneous edits",
    heading: "Conflict-Free Merge (OT / CRDT) — At a glance",
    tag: "Zero Lost Edits · Eventual Sync",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like two editors marking different words on the same page: a smart copy-editor shifts page positions so neither note erases the other.",
      },
      {
        label: "OT (Operational Transformation)",
        text: "A central server assigns a global revision order and transforms incoming character indices against earlier edits (used by Google Docs).",
      },
      {
        label: "CRDT (Conflict-Free Replicated Data Type)",
        text: "Every character gets a globally unique fractional ID (Identifier), so operations commute and merge identically in any order — even offline (used by Figma & Yjs).",
      },
      {
        label: "Core guarantee",
        text: "Strong Eventual Consistency: once all devices receive the same set of operations, their documents are mathematically guaranteed to match 100%.",
      },
    ],
    pro: "Eliminates 'last write wins' clobbering and lets users keep typing optimistically at 0 ms local latency.",
    con: "OT transform matrices are tricky to implement bug-free; CRDTs carry extra per-character ID and tombstone memory overhead.",
  },
] as const;

export function CollabPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), COLLAB_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = COLLAB_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Collaborative Editor into its two foundational engines: <b>Live Edit Sync (WebSockets)</b> to stream tiny keystrokes in real time, and <b>Conflict-Free Merge (OT — Operational Transformation / CRDT — Conflict-Free Replicated Data Type)</b> so concurrent edits converge identically.
        </span>
      </div>

      <div className={s.grid2}>
        {COLLAB_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="WebSocket live edit sync flow from Maya browser to Room Gateway to Leo device">
              {/* Wires painted BEFORE nodes */}
              <path d="M 164 59 L 252 59" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <path d="M 428 59 L 516 59" stroke="#244019" strokeWidth="2.3" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 164 59 L 252 59" />
              </circle>
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 428 59 L 516 59" />
              </circle>

              {/* Maya Client */}
              <rect x="14" y="20" width="150" height="78" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="89" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Maya (Browser)</text>
              <text x="89" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">ins(&quot;Launch&quot;, 11)</text>
              <text x="89" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">~50 bytes · WSS</text>

              {/* Room Gateway */}
              <rect x="252" y="18" width="176" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="340" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Doc Room Gateway</text>
              <text x="340" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Sticky doc_42 + Pub/Sub</text>
              <text x="340" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Fan-out in &lt; 100 ms ✓</text>

              {/* Leo Client */}
              <rect x="516" y="20" width="150" height="78" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="591" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Leo (Phone)</text>
              <text x="591" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Applies live delta</text>
              <text x="591" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Live cursor + text ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Conflict-free merge diagram showing Maya and Leo concurrent edits converging via OT or CRDT into identical final text">
              {/* Wires painted BEFORE nodes */}
              <path d="M 176 34 L 250 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 176 84 L 250 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 430 59 L 490 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 176 34 L 250 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 176 84 L 250 59" />
              </circle>
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.4s" path="M 430 59 L 490 59" />
              </circle>

              {/* Op A */}
              <rect x="14" y="12" width="162" height="42" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="95" y="30" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Maya: +&quot;Launch&quot;</text>
              <text x="95" y="45" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">at pos 11 (rev 4)</text>

              {/* Op B */}
              <rect x="14" y="64" width="162" height="42" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="95" y="82" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Leo: +&quot;Monday&quot;</text>
              <text x="95" y="97" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">at pos 11 (rev 4)</text>

              {/* OT / CRDT Merge Engine */}
              <rect x="250" y="18" width="180" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="340" y="43" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">OT / CRDT Engine</text>
              <text x="340" y="62" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Shift index / Unique ID</text>
              <text x="340" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Deterministic tie-break ✓</text>

              {/* Converged Output */}
              <rect x="490" y="20" width="176" height="78" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
              <text x="578" y="45" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">100% Identical Doc</text>
              <text x="578" y="64" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">&quot;Launch Monday&quot; ✓</text>
              <text x="578" y="82" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Both Maya &amp; Leo match</text>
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
    note: "Clarify scope first: live multi-user text editing, live cursors/presence, offline editing with clean reconnect, and full version history. Target < 100 ms (milliseconds) remote keystroke latency and zero lost edits.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 10M DAU",
    state: "1M Concurrent",
    tone: "ok" as const,
    note: "Assume 10M DAU (Daily Active Users) with ~10% online at peak → ~1 million concurrent WebSocket connections across ~200K–300K active document rooms. One gateway node holds ~50K sockets → ~20–30 gateway nodes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Keystroke Rate",
    state: "~500K Ops/s Peak",
    tone: "warn" as const,
    note: "Active typists average ~5 keystrokes/sec, so 100K simultaneous typists generate ~500K character ops/sec at peak. Batching edits every 50–100 ms (milliseconds) cuts network frames by 3–5× down to ~120K WebSocket messages/sec!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Edit Log Size",
    state: "~5 TB/mo Log",
    tone: "db" as const,
    note: "Each compact operation is ~50 bytes (doc_id, op_id, user_id, pos/ID, char). At ~100 billion ops/month, the append-only Operation Log grows ~5 TB (Terabytes)/month (~60 TB/year raw, ~15 TB compressed) — partitioned by doc_id.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Snapshots",
    state: "Fast Doc Open",
    tone: "cache" as const,
    note: "Replaying 1 million historical operations every time someone opens a doc would take seconds! Save a compressed full-document Snapshot to S3 / Object Storage every ~200 ops or 5 minutes so opening a doc loads Snapshot + last few ops in ~50 ms.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Room Fan-Out",
    state: "Hot Doc Guard",
    tone: "bad" as const,
    note: "99% of docs have 2–10 editors, but a company-wide all-hands doc can have 1,000 people open! Cap active concurrent writers (~100) and stream read-only viewers via dedicated fan-out relays so one hot doc never melts a gateway node.",
    anchor: { x: 340, y: 254 },
  },
];

export function CollabSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : idx === 3 ? "db" : idx === 4 ? "cache" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Size a Google Docs-scale editor in 60 seconds: 10M DAU (Daily Active Users), ~1M live WebSockets, ~500K peak ops/sec batched into ~120K frames/sec, ~5 TB/month Op Log, periodic S3 Snapshots, and Hot-Doc fan-out limits.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing &amp; Room Fan-Out Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Collaborative editor capacity sizing diagram covering scope, 10M DAU, keystroke rate, op log size, snapshots, and room fan-out">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Live Co-Editing", d: "Multiple users type in the same doc together" },
                    { t: "2. Live Presence", d: "Colored cursors, selections & active avatars" },
                    { t: "3. Offline + Re-Sync", d: "Keep editing on flights; auto-merge on reconnect" },
                    { t: "4. Version History", d: "Jump back to any earlier document checkpoint" },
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
                    { t: "Instant Local Typing", d: "0 ms local echo; < 100 ms remote keystroke sync" },
                    { t: "Strong Convergence", d: "All editors land on identical text — 0 lost edits" },
                    { t: "Durable History", d: "Accepted ops never disappear on server crash" },
                    { t: "Graceful Hot Docs", d: "100 writers + 1,000 viewers without lag" },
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
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">10M DAU (Daily Active Users) → ~1M Live WebSocket Connections</text>

                  <rect x="40" y="64" width="180" height="72" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="130" y="92" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1e3568">10M DAU</text>
                  <text x="130" y="112" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Daily active editors</text>

                  <text x="236" y="106" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">→</text>

                  <rect x="252" y="64" width="180" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="342" y="92" textAnchor="middle" fontSize="15" fontWeight="900" fill="#244019">~1M Live</text>
                  <text x="342" y="112" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#244019">Concurrent WebSockets</text>

                  <text x="448" y="106" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">→</text>

                  <rect x="464" y="64" width="176" height="72" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="552" y="92" textAnchor="middle" fontSize="15" fontWeight="900" fill="#6b4910">~25 Nodes</text>
                  <text x="552" y="112" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#6b4910">~50K sockets / node ✓</text>

                  <rect x="40" y="160" width="600" height="68" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />
                  <text x="58" y="185" fontSize="10.8" fontWeight="800" fill="#2a2622">Active Document Rooms: ~250K rooms open simultaneously</text>
                  <text x="58" y="206" fontSize="9.5" fontWeight="700" fill="#4f473f">Average ~3–4 collaborators per open doc → sticky routing keeps each doc&apos;s room state in RAM (~50 KB/doc ≈ 12 GB cluster RAM).</text>
                </>
              )}

              {/* STEP 3: KEYSTROKE RATE */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Keystroke Rate: Batching Every 50–100 ms Cuts Network Load 4×</text>

                  <text x="40" y="84" fontSize="10.6" fontWeight="800" fill="#a8402f">Raw Keystrokes</text>
                  <rect x="176" y="66" width="460" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="406" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">~500,000 chars/sec (100K active typists × 5 keys/sec)</text>

                  <text x="40" y="136" fontSize="10.6" fontWeight="800" fill="#244019">Batched Frames</text>
                  <rect x="176" y="118" width="460" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="118" width="136" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="244" y="136" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">~120K frames/s</text>
                  <text x="326" y="136" fontSize="9.6" fontWeight="800" fill="#244019">← 4× fewer WebSocket packets, still &lt; 100 ms!</text>

                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 186 132 L 302 132" />
                  </circle>

                  <rect x="40" y="170" width="290" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="56" y="193" fontSize="10.6" fontWeight="800" fill="#6b4910">Payload Size: Tiny Deltas</text>
                  <text x="56" y="212" fontSize="9.3" fontWeight="700" fill="#4f473f">~50 bytes/op vs 50 KB full doc (1,000× smaller!)</text>

                  <rect x="350" y="170" width="290" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="366" y="193" fontSize="10.6" fontWeight="800" fill="#1e3568">Bandwidth Budget</text>
                  <text x="366" y="212" fontSize="9.3" fontWeight="700" fill="#4f473f">500K ops/s × 50 B ≈ 25 MB/s ingress globally ✓</text>
                </>
              )}

              {/* STEP 4: EDIT LOG SIZE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Append-Only Edit Log Math: ~5 TB (Terabytes) / Month</text>

                  <rect x="40" y="64" width="170" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="125" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">100 Billion</text>
                  <text x="125" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">edit ops / month</text>

                  <text x="230" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="250" y="64" width="170" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="335" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">~50 Bytes</text>
                  <text x="335" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">doc + rev + op + user</text>

                  <text x="440" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="460" y="64" width="180" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="550" y="88" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#4f3285">~5 TB / mo</text>
                  <text x="550" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">~15 TB/yr compressed ✓</text>

                  <text x="40" y="154" fontSize="10.4" fontWeight="800" fill="#2a2622">Partitioned by doc_id across Cassandra / Sharded PostgreSQL:</text>
                  {["Partition A (doc_1..)", "Partition B (doc_42..)", "Partition C (doc_99..)"].map((label, si) => (
                    <g key={label}>
                      <rect x={40 + si * 206} y="168" width="190" height="62" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                      <text x={135 + si * 206} y="194" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">{label}</text>
                      <text x={135 + si * 206} y="214" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Append-only · Sorted by rev</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 5: SNAPSHOTS */}
              {idx === 4 && (
                <>
                  <path d="M 186 112 L 266 112" stroke="#7b2541" strokeWidth="2.3" fill="none" />
                  <path d="M 434 112 L 502 112" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 186 112 L 266 112" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 434 112 L 502 112" />
                  </circle>

                  <rect x="20" y="44" width="166" height="136" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="103" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7b2541">S3 Snapshot</text>
                  <text x="103" y="95" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Saved at rev #10,000</text>
                  <rect x="38" y="112" width="130" height="46" rx="9" fill="#fff" stroke="#7b2541" strokeWidth="1.3" />
                  <text x="103" y="132" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">~50 KB gzip blob</text>
                  <text x="103" y="148" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Every 200 ops / 5 min</text>

                  <rect x="266" y="44" width="168" height="136" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="350" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">+ Tail Op Log</text>
                  <text x="350" y="95" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Only rev #10,001..#10,042</text>
                  <rect x="284" y="112" width="132" height="46" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="350" y="132" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">42 tiny deltas</text>
                  <text x="350" y="148" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Replays in ~3 ms ✓</text>

                  <rect x="502" y="44" width="158" height="136" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="581" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Fast Doc Open</text>
                  <text x="581" y="95" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">~50 ms total load!</text>
                  <rect x="520" y="112" width="122" height="46" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="581" y="132" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Bonus: History</text>
                  <text x="581" y="148" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Instant time-travel</text>

                  <rect x="70" y="198" width="540" height="44" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />
                  <text x="340" y="224" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                    Without snapshots, opening a 1-year-old doc would replay 1,000,000 ops and freeze the browser!
                  </text>
                </>
              )}

              {/* STEP 6: ROOM FAN-OUT */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#a8402f">Room Fan-Out: Protecting Against 1,000-Person All-Hands Docs</text>

                  <rect x="40" y="66" width="286" height="106" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="56" y="90" fontSize="11.2" fontWeight="800" fill="#244019">Normal Doc (99% of traffic)</text>
                  <text x="56" y="112" fontSize="9.4" fontWeight="700" fill="#4f473f">• 2–10 active editors in 1 Room</text>
                  <text x="56" y="132" fontSize="9.4" fontWeight="700" fill="#4f473f">• Direct WebSocket broadcast</text>
                  <text x="56" y="152" fontSize="9.4" fontWeight="800" fill="#244019">• Tiny CPU &amp; RAM footprint ✓</text>

                  <rect x="350" y="66" width="290" height="106" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="366" y="90" fontSize="11.2" fontWeight="800" fill="#7c271b">Hot All-Hands Doc (1,000+ users)</text>
                  <text x="366" y="112" fontSize="9.4" fontWeight="700" fill="#4f473f">• Cap active writers (~100 max)</text>
                  <text x="366" y="132" fontSize="9.4" fontWeight="700" fill="#4f473f">• Route viewers to read-only fan-out relays</text>
                  <text x="366" y="152" fontSize="9.4" fontWeight="800" fill="#7c271b">• Throttle cursor presence broadcasts ⚠</text>

                  <rect x="40" y="190" width="600" height="44" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="216" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    Why? 1,000 cursors × 10 moves/sec = 10,000 × 1,000 = 10M fan-out events/sec on ONE doc unless throttled!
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / 10M DAU</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Keystroke Rate</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Op Log / Snapshots</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Hot-Doc Fan-Out</span>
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
 * 3. STEP 4 — ARCHITECTURE EVOLUTION & RESILIENCE (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Naive Lock",
    state: "Blocked ✕",
    tone: "bad" as const,
    latency: "Blocked ✕",
    latencyTone: "bad" as const,
    note: "Naive approach: lock the entire file while Maya edits, or let everyone POST the whole file over HTTP. Either Leo is locked out or the last person to hit Save silently erases everyone else's work!",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "2 · WebSocket Rooms",
    state: "< 100 ms Live",
    tone: "info" as const,
    latency: "< 100 ms",
    latencyTone: "client" as const,
    note: "Upgrade to a stateful Collaboration Gateway with persistent WebSockets! Route everyone editing doc_42 to the same room (using consistent hashing + Redis Pub/Sub across nodes) for instant delta broadcasts.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "3 · OT/CRDT Engine",
    state: "Zero Conflict ✓",
    tone: "ok" as const,
    latency: "~45 ms ✓",
    latencyTone: "server" as const,
    note: "Place an OT (Operational Transformation) or CRDT (Conflict-Free Replicated Data Type) engine inside the Document Room. Simultaneous edits at the same position are transformed or ordered deterministically so every client converges.",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "4 · Append-Only Op Log",
    state: "Durable WAL",
    tone: "db" as const,
    latency: "~45 ms ✓",
    latencyTone: "db" as const,
    note: "Persist every accepted operation to an append-only Op Log (Cassandra or sharded PostgreSQL partitioned by doc_id, ordered by revision). If a gateway node crashes, a new node reloads the exact state from the log!",
    anchor: { x: 468, y: 100 },
  },
  {
    pill: "5 · Periodic Snapshots",
    state: "~50 ms Open ✓",
    tone: "cache" as const,
    latency: "~50 ms Open",
    latencyTone: "cache" as const,
    note: "An async Snapshot Worker periodically compacts the Op Log into compressed full-doc checkpoints in S3 / Object Storage (every ~200 ops or 5 min). Opening a doc or viewing Version History is now instant!",
    anchor: { x: 468, y: 254 },
  },
  {
    pill: "6 · Offline Re-Sync",
    state: "Airplane Safe ✓",
    tone: "warn" as const,
    latency: "Auto-Merge ✓",
    latencyTone: "warn" as const,
    note: "When Leo's Wi-Fi drops, the browser saves his edits locally in IndexedDB. On reconnect, Leo sends his last_revision (OT) or state vector (CRDT), pulls missed operations, merges cleanly, and broadcasts his offline edits!",
    anchor: { x: 96, y: 20 },
  },
];

export function CollabArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const isNaive = idx === 0;
  const hasWS = idx >= 1;
  const hasEngine = idx >= 2;
  const hasOpLog = idx >= 3;
  const hasSnapshots = idx >= 4;
  const hasOffline = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve a Collaborative Editor from a broken file lock to production scale: WebSocket Rooms → OT/CRDT Merge Engine → Append-Only Op Log → Periodic S3 Snapshots → Offline IndexedDB Re-Sync.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Editors → WS Rooms → Merge / Op Log / Snapshots</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              {step.latency}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated collaborative editor architecture diagram showing Clients, WebSocket Room Gateway, OT or CRDT Engine, Append-Only Op Log, and S3 Snapshots">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path
                d="M 142 132 L 194 132"
                stroke={isNaive ? "#a8402f" : hasOffline ? "#b7852b" : "#1e3568"}
                strokeWidth="2.4"
                strokeDasharray={hasOffline ? "5 4" : undefined}
                fill="none"
              />
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={hasEngine ? "#244019" : "#d6cfc4"}
                strokeWidth={hasEngine ? "2.4" : "1.5"}
                strokeDasharray={hasEngine ? undefined : "5 4"}
                fill="none"
              />
              <path
                d="M 326 132 L 404 132"
                stroke={hasOpLog ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasOpLog ? "2.2" : "1.5"}
                strokeDasharray={hasOpLog ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={hasSnapshots ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasSnapshots ? "2.4" : "1.5"}
                strokeDasharray={hasSnapshots ? undefined : "4 4"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              {!isNaive && (
                <circle r="4.3" fill={hasOffline ? "#b7852b" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
                </circle>
              )}
              {hasEngine && (
                <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.5s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {hasOpLog && (
                <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {hasSnapshots && (
                <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.4s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Maya & Leo Clients */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={hasOffline ? "#fff3d6" : "#dfebf9"}
                stroke={hasOffline ? "#b7852b" : "#2a2622"}
                strokeWidth={hasOffline ? "2.2" : "1.8"}
              />
              <image href="/icons/collab/collab-doc.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasOffline ? "#6b4910" : "#1e3568"}>
                {hasOffline ? "Offline Queue" : "Maya & Leo"}
              </text>
              <rect x="26" y="160" width="108" height="30" rx="9" fill="#fff" stroke={hasOffline ? "#b7852b" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={hasOffline ? "#6b4910" : "#4f473f"}>
                {hasOffline ? "IndexedDB Sync ✓" : isNaive ? "HTTP POST (Slow)" : "WebSocket Deltas"}
              </text>

              {/* Center: WebSocket Room Gateway */}
              <rect
                x="194"
                y="62"
                width="132"
                height="140"
                rx="15"
                fill={isNaive ? "#fce0dc" : "#fff"}
                stroke={isNaive ? "#a8402f" : "#2a2622"}
                strokeWidth="1.9"
              />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={isNaive ? "#7c271b" : "#2a2622"}>
                {isNaive ? "File Lock Server" : "WS Room Gateway"}
              </text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill={isNaive ? "#fff" : "#e2f2d7"} stroke={isNaive ? "#a8402f" : "#244019"} strokeWidth="1.3" />
              <text x="260" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={isNaive ? "#a8402f" : "#244019"}>
                {isNaive ? "1 Writer Only ✕" : "Sticky doc_42 ✓"}
              </text>

              {/* Top-Right: OT / CRDT Merge Engine */}
              <g opacity={hasEngine ? 1 : 0.34}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#e2f2d7"
                  stroke="#244019"
                  strokeWidth={idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#244019">
                  OT / CRDT Merge Engine
                </text>
                <text x="420" y="60" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  Resolves concurrent ops → 100% convergence
                </text>
              </g>

              {/* Middle-Right: Append-Only Op Log */}
              <g opacity={hasOpLog ? 1 : 0.34}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#f2eaf9"
                  stroke="#4f3285"
                  strokeWidth={idx === 3 ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#4f3285">
                  Append-Only Op Log (WAL)
                </text>
                <text x="420" y="140" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  Cassandra / Sharded DB · partitioned by doc_id
                </text>
              </g>

              {/* Bottom-Right: Periodic S3 Snapshots */}
              <g opacity={hasSnapshots ? 1 : 0.34}>
                <rect
                  x="404"
                  y="178"
                  width="258"
                  height="74"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="202" fontSize="11.4" fontWeight="800" fill="#7b2541">
                  Periodic Snapshots (S3 / Blob)
                </text>
                <rect x="420" y="213" width="226" height="27" rx="8" fill="#fff" stroke="#7b2541" strokeWidth="1.3" />
                <text x="533" y="230" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#7b2541">
                  Compact every 200 ops → ~50 ms open ✓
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />WS Rooms</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />OT / CRDT Engine</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Append-Only Log</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />S3 Snapshots</span>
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
 * 4. STEP 5 — 4 KEY DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · OT vs CRDT",
    state: "Central vs Decentralized",
    tone: "info" as const,
    title: "1/4 · OT vs CRDT",
    sub: "Index transform vs unique character IDs",
    points: [
      "OT: tiny memory, needs central server order",
      "CRDT: merges offline/P2P with zero coordinator",
      "Modern CRDTs (Yjs, Automerge) rival OT speed",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "OT (Operational Transformation) transforms integer positions against a central server's revision history — low memory overhead, great for Google Docs. CRDT (Conflict-Free Replicated Data Type) gives every character a unique ID so edits merge in any order — unbeatable for offline-first apps!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · P2P vs Central Server",
    state: "Auth & durability win",
    tone: "ok" as const,
    title: "2/4 · P2P vs Central Server",
    sub: "Why even CRDT apps keep a central server",
    points: [
      "Pure P2P (WebRTC) breaks behind corporate NATs",
      "Central server enforces permissions & ACLs",
      "Persists Op Log & Snapshots when all tabs close",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Even when you choose CRDTs, production apps still route through a Central Server! Peer-to-Peer (P2P) struggles with firewalls, access control (ACL — Access Control List), and durability when everyone closes their laptop.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Memory Tombstones",
    state: "Compact deleted chars",
    tone: "warn" as const,
    title: "3/4 · Memory Tombstones",
    sub: "Deleted CRDT characters still occupy space",
    points: [
      "CRDT deletes mark chars as hidden 'tombstones'",
      "Heavy editing bloats doc RAM & load size",
      "Fix: garbage-collect tombstones in Snapshots",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "In CRDTs, deleting a character cannot erase its ID immediately because an offline user might still insert next to it — so it becomes a hidden Tombstone. Over months, tombstones bloat memory until you run periodic checkpoint compaction / garbage collection.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Presence Ephemeral",
    state: "Never save cursors to DB",
    tone: "db" as const,
    title: "4/4 · Presence Ephemeral",
    sub: "Split cursor chatter from durable edits",
    points: [
      "Cursors & 'Maya is typing' change 10×/sec",
      "Broadcast over ephemeral WebSocket / Redis only",
      "NEVER persist presence in the durable Op Log!",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Separate durable document operations from ephemeral Presence (cursor coordinates, text highlights, online avatars). Presence is fire-and-forget over WebSocket/Redis with TTL (Time To Live) — never write cursor moves to your database Op Log!",
    anchor: { x: 505, y: 256 },
  },
];

export function CollabTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 senior trade-offs interviewers probe in Collaborative Editor designs: OT vs CRDT, P2P vs Central Server, CRDT Memory Tombstones, and keeping Presence strictly ephemeral.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Collaborative Editor Trade-Offs</span>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing OT vs CRDT, P2P vs Central Server, Memory Tombstones, and Ephemeral Presence">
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
 * 5. STEP 6 — CHOOSE THE RIGHT COLLABORATION ENGINE (moments: 4)
 * ========================================================================== */

const COLLAB_CHOOSE_CASES = [
  {
    id: "gdocs",
    title: "1 · Google Docs Web",
    signal: "Rich long-form web docs with strict server permissions & linear history",
    winner: "ot" as const,
    winnerTone: "client" as const,
    winnerLabel: "Centralized OT",
    winnerTools: "WebSocket · OT Server · Op Log",
    why: "Centralized OT (Operational Transformation) keeps memory tiny on 100-page documents, enforces strict server-side ACLs (Access Control Lists), and produces a single clean linear revision history.",
    switchLater: "Layer CRDTs (Conflict-Free Replicated Data Types) if you later need multi-day offline mobile editing with zero central coordination.",
    otNote: "Winner! Minimal RAM + clean linear history",
    crdtNote: "Works well, but extra tombstone metadata on huge docs",
    lwwNote: "Breaks! Overwrites entire paragraphs on concurrent typing",
  },
  {
    id: "offline",
    title: "2 · Offline Notes App",
    signal: "Local-first mobile & desktop notes edited on airplanes for days",
    winner: "crdt" as const,
    winnerTone: "server" as const,
    winnerLabel: "CRDT (Yjs / Automerge)",
    winnerTools: "CRDT · IndexedDB · State Vector Sync",
    why: "CRDTs (Conflict-Free Replicated Data Types) let devices edit independently offline for days and merge automatically on reconnect in any order — no central transform bottleneck required!",
    switchLater: "Add periodic server-side snapshot compaction so long-lived notebooks shed deleted tombstones.",
    otNote: "Painful: rebasing days of offline edits hits OT edge cases",
    crdtNote: "Winner! Mathematically guaranteed offline merge",
    lwwNote: "Loses offline edits whenever two devices edit the same note",
  },
  {
    id: "figma",
    title: "3 · Figma Canvas",
    signal: "2D design shapes, layers, colors & positions edited at 60 FPS",
    winner: "crdt" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Property CRDT + WS",
    winnerTools: "Object-Tree LWW CRDT · Fractional Index",
    why: "Canvas apps model shapes as an object tree (object_id → property → value) using Last-Write-Wins Property CRDTs + Fractional Indexing for layer order — super fast over WebSockets with zero text-index shifting.",
    switchLater: "Use a sequence CRDT or OT only inside individual rich-text boxes placed on the canvas.",
    otNote: "Overkill for independent 2D object properties (x, y, fill)",
    crdtNote: "Winner! Property CRDT + Fractional Indexing at 60 FPS",
    lwwNote: "Whole-canvas LWW would erase teammates' new shapes",
  },
  {
    id: "form",
    title: "4 · Small Form Co-Edit",
    signal: "CRM ticket or settings form with 10 discrete fields (title, status, owner)",
    winner: "lww" as const,
    winnerTone: "db" as const,
    winnerLabel: "Field-Level LWW",
    winnerTools: "WebSocket · Field LWW · Optimistic UI",
    why: "When users rarely type inside the exact same character string, Field-Level Last-Write-Wins (LWW) with version checks ships in days instead of months — zero OT/CRDT complexity!",
    switchLater: "Upgrade only the long 'Description' textarea to Yjs CRDT if users start co-writing specs inside tickets.",
    otNote: "Unnecessary complexity for simple dropdowns & inputs",
    crdtNote: "Over-engineered unless rich multi-user text editing is needed",
    lwwNote: "Winner! Simple, fast & ships in days",
  },
] as const;

export function CollabChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), COLLAB_CHOOSE_CASES.length - 1);
  const c = COLLAB_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "ot",
      label: "Centralized OT + WebSocket Rooms",
      icon: "/icons/collab/collab-doc.jpg",
      y: 18,
      note: c.otNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "ot",
    },
    {
      key: "crdt",
      label: "CRDT (Yjs / Property Tree) + Sync",
      icon: "/icons/collab/crdt-merge.jpg",
      y: 74,
      note: c.crdtNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "crdt",
    },
    {
      key: "lww",
      label: "Field-Level LWW + Optimistic UI",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.lwwNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "lww",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world collaborative apps to the right sync engine — Centralized OT (Operational Transformation), CRDT (Conflict-Free Replicated Data Type), or simple Field-Level LWW (Last-Write-Wins).
        </span>
      </div>

      <div className={s.grid4}>
        {COLLAB_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning collaborative editor pattern comparison for ${c.title}`}>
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
 * 6. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Collaborative Docs Hub: Start with sizing (10M DAU, ~1M WebSockets, ~500K ops/sec batched every 50–100 ms), then walk the 3 branches — Live Sync & Merge (OT/CRDT), Durable Op Log & S3 Snapshots, and Offline Re-Sync + Hot-Doc Guards.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Simultaneous Typing",
    say: "Point at Branch 1 (Live Sync & Merge): Never send full files or lock the doc. Stream tiny character deltas over persistent WebSocket rooms; OT shifts concurrent positions against the server's revision order, or CRDT assigns unique character IDs so both Maya's and Leo's edits merge deterministically with zero lost text!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · OT vs CRDT",
    say: "Point above Branch 1/2 wire: Pick centralized OT (Operational Transformation) for Google Docs-style web apps where a central server already enforces permissions and you want minimal memory. Pick CRDT (Conflict-Free Replicated Data Type, like Yjs) for local-first offline apps or Figma-style canvases — just compact tombstones periodically.",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q3 · Offline Reconnect",
    say: "Point at Branch 3 (Offline & Hot Docs): Buffer offline edits locally in IndexedDB so typing stays 0 ms. When Wi-Fi returns, send your last_revision (OT) or state vector (CRDT), fetch only missed operations, merge locally, and flush your queued edits cleanly.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Large Doc History",
    say: "Point at Branch 2 (Op Log & Snapshots): Don't replay 1 million keystrokes on doc open! Persist every op to an append-only Op Log partitioned by doc_id, and run an async Snapshot Worker every ~200 ops or 5 min to save compressed checkpoints in S3 — opening any doc or version history loads Snapshot + tail ops in ~50 ms!",
    anchor: { x: 506, y: 100 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do two users type at the exact same spot without overwriting?",
    a: "Stream tiny character ops over WebSocket rooms and resolve them with OT (server-ordered index transform) or CRDT (globally unique character IDs) so both converge 100%.",
  },
  {
    tab: 2,
    q: "Q2 · When should you pick OT vs CRDT?",
    a: "OT fits central web docs with low memory needs (Google Docs); CRDT wins for offline-first apps & canvases (Notion/Yjs/Figma) if you compact tombstones.",
  },
  {
    tab: 3,
    q: "Q3 · How does offline editing and reconnect work cleanly?",
    a: "Store local edits in IndexedDB; on reconnect exchange last_revision or CRDT state vector to pull missed ops and merge automatically without conflict popups.",
  },
  {
    tab: 4,
    q: "Q4 · How do you open a 1-year-old doc fast and support version history?",
    a: "Combine an append-only Op Log with periodic compressed S3 Snapshots (every ~200 ops or 5 min) so opening loads Snapshot + small tail in ~50 ms.",
  },
] as const;

const PITCH_30S =
  "A Collaborative Document Editor like Google Docs serves ~10M DAU (Daily Active Users) and ~1M concurrent WebSocket connections by streaming tiny ~50-byte keystroke operations batched every 50–100 ms (milliseconds) instead of full files. Each document maps to a sticky WebSocket Room Gateway (with Redis Pub/Sub across nodes) backed by either centralized OT (Operational Transformation) for low-memory web docs or a CRDT (Conflict-Free Replicated Data Type) for seamless offline-first merging. Every accepted operation is persisted to an append-only Op Log partitioned by doc_id, while an async Snapshot Worker compacts periodic checkpoints to S3 / Object Storage so opening long-lived docs and version history takes ~50 ms. Finally, we keep live cursors and presence strictly ephemeral (never written to the Op Log), buffer offline edits in IndexedDB, and route read-only viewers on 1,000-person hot docs to fan-out relays.";

const MEMORY_PILLS = [
  "10M DAU · ~1M Live WebSockets · ~25 Gateways",
  "Batch Keystrokes 50–100 ms (< 100 ms Sync)",
  "OT = Central Order · CRDT = Unique IDs / Offline",
  "Append-Only Op Log + Periodic S3 Snapshots",
  "Presence (Cursors) = Ephemeral · Never in DB",
  "Hot Docs: Cap Writers + Viewer Fan-Out Relays",
];

export function CollabInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showSync = idx === 0 || idx === 1 || idx === 2;
  const showStorage = idx === 0 || idx === 4;
  const showOffline = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Collaborative Editor whiteboard: connect the core Document Room Hub to Live Sync &amp; Merge (OT / CRDT), Storage &amp; Snapshots (Op Log + S3), and Offline Re-Sync + Hot-Doc Scale.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Collaborative Docs hub to Live Sync and OT or CRDT Merge, Op Log and S3 Snapshots, and Offline Reconnect plus Hot-Doc Scale">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Collaborative Docs Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/collab/collab-doc.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Collab Docs</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">1M WS · &lt;100 ms</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showSync ? "#244019" : "#d6cfc4"} strokeWidth={showSync ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showStorage ? "#4f3285" : "#d6cfc4"} strokeWidth={showStorage ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showOffline ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showOffline ? "2.4" : "1.5"}
            strokeDasharray={idx === 3 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showSync && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showStorage && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showOffline && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q2 OT vs CRDT badge (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 2 && (
            <g>
              <rect x="196" y="120" width="140" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                OT Central vs CRDT
              </text>
            </g>
          )}

          {/* Branch 1: Live Sync & Merge */}
          <g opacity={showSync ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 1 || idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/collab/crdt-merge.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#244019">1 · Live Sync &amp; Merge</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">WS Rooms · OT / CRDT · Ephemeral Cursors</text>
          </g>

          {/* Branch 2: Storage & Snapshots */}
          <g opacity={showStorage ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#4f3285">2 · Op Log &amp; Snapshots</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Append-Only WAL · S3 Checkpoints (~50 ms)</text>
          </g>

          {/* Branch 3: Offline & Hot-Doc Scale */}
          <g opacity={showOffline ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 3 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/collab/collab-doc.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#6b4910">3 · Offline &amp; Hot Docs</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">IndexedDB Re-Sync · Tombstone GC · Fan-Out</text>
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
          <small>Step 1 · Stream Deltas</small>
          <span>Size 10M DAU (~1M WS), batch keystrokes 50–100 ms, and route each doc to a sticky room.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Guarantee Merge</small>
          <span>Pick OT (centralized web docs) or CRDT (offline-first / canvases) so all screens converge 100%.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Scale &amp; Persist</small>
          <span>Append-only Op Log + S3 Snapshots, ephemeral cursors, IndexedDB offline sync, and hot-doc relays.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I stream ~50-byte keystroke deltas over sticky WebSocket rooms, merge concurrent edits deterministically with OT or CRDTs, persist to an append-only Op Log with periodic S3 Snapshots for ~50 ms opens, and keep cursor presence strictly ephemeral.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just POST the whole document text every 2 seconds to a SQL database and let the latest timestamp win — and save cursor coordinates in the same table.&rdquo;
        </div>
      </div>
    </div>
  );
}
