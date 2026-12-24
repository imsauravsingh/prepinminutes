"use client";

/*
 * Bespoke white-stage visual scenes for Cloud Storage (Drive) (`cloud-file-sync`):
 *   0. DriveSyncIntroScene     (drv-intro, moments: 4)        — End-user intro: The Pain, Edit on Laptop, Sync Tiny Change, Ready on Phone
 *   1. DriveSyncPillarsScene   (drv-pillars, moments: 2)      — Delta Block Sync (Bandwidth) vs Change Notify (All Devices) + At a glance + mini SVG
 *   2. DriveSyncSizingScene    (drv-sizing, moments: 6)       — Scope, 50M Users, Daily Edits, Block Size 4 MB, Deduplication, Storage Math
 *   3. DriveSyncArchScene      (drv-architecture, moments: 6) — Naive Full Upload, Chunk & Hash, Block Store, Meta DB & Versions, Notify Service, Conflict Copy
 *   4. DriveSyncTradeoffsScene (drv-tradeoffs, moments: 4)    — 2×2 spotlight: Block Size, Cold vs Hot Storage, Offline Conflicts, Deduplication Privacy
 *   5. DriveSyncChooseScene    (drv-choose, moments: 4)       — Team Docs, Huge Video Backup, Mobile Photos, Local-First Notes
 *   6. DriveSyncInterviewScene (drv-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./DriveSyncScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS CLOUD FILE SYNC? (Dual-Device Laptop ↔ Phone Live View)
 * ========================================================================== */

const INTRO_STEPS = [
  "1 · The Pain",
  "2 · Edit on Laptop",
  "3 · Sync Tiny Change",
  "4 · Ready on Phone",
] as const;

const INTRO_DOCS = [
  {
    name: "slides.pdf",
    badge: "PDF",
    tone: "pdf" as const,
    sizeLabel: "40 MB",
    sliceMb: 10,
    painName: "final_v2_REAL.pdf",
    actionLabel: "Fix 1 Slide & Save →",
    beforeLine: "Page 12: Q4 Revenue = $1.2M (typo!)",
    afterLine: "Page 12: Q4 Revenue = $2.1M ✓",
    syncedToast: "Updated 2s ago ✓",
  },
  {
    name: "budget.xlsx",
    badge: "XLS",
    tone: "xls" as const,
    sizeLabel: "8 MB",
    sliceMb: 2,
    painName: "budget_v2_REAL.xlsx",
    actionLabel: "Edit 1 Cell & Save →",
    beforeLine: "Row 48: Travel Budget = $400 (old)",
    afterLine: "Row 48: Travel Budget = $650 ✓",
    syncedToast: "Updated 2s ago ✓",
  },
  {
    name: "trip.jpg",
    badge: "JPG",
    tone: "jpg" as const,
    sizeLabel: "16 MB",
    sliceMb: 4,
    painName: "trip_final_REAL.jpg",
    actionLabel: "Brighten Photo & Save →",
    beforeLine: "Sunset photo: dim & crooked",
    afterLine: "Sunset photo: bright & cropped ✓",
    syncedToast: "Updated 2s ago ✓",
  },
] as const;

export function DriveSyncIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [docIdx, setDocIdx] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);

  const doc = INTRO_DOCS[docIdx];
  const isEdited = step >= 1;
  const isSyncing = step === 2;
  const isReadyOnPhone = step >= 3;
  const focusPhone = step === 3;

  const pickDoc = (i: number) => {
    setDocIdx(i);
    setPreviewOpen(false);
    if (step === 3) onPick?.(1);
  };

  const handlePrimaryAction = () => {
    if (step === 0) {
      onPick?.(1);
    } else if (step === 1) {
      onPick?.(2);
    } else if (step === 2) {
      onPick?.(3);
    } else {
      setPreviewOpen(false);
      onPick?.(1);
    }
  };

  const sliceState = (sliceNum: number) => {
    if (step === 1) return sliceNum === 3 ? "edited" : "skipped";
    if (step === 2) return sliceNum === 3 ? "uploading" : "skipped";
    return sliceNum === 3 ? "synced" : "idle";
  };

  const sliceLabel = (sliceNum: number) => {
    if (step === 1) return sliceNum === 3 ? "Changed" : "Same";
    if (step === 2) return sliceNum === 3 ? `↑ ${doc.sliceMb} MB` : "Skipped";
    return sliceNum === 3 ? "Synced ✓" : "Matched";
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how <b>Dropbox / Google Drive</b> keeps <b>your laptop and phone</b> in sync automatically — stop emailing yourself <code>final_v2_REAL.pdf</code> and watch only the tiny changed piece fly across!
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

        <div className={s.dualDeviceGrid}>
          {/* LEFT DEVICE: YOUR LAPTOP (Local Sync Folder) */}
          <div
            className={s.laptopDevice}
            data-focus={!focusPhone}
            data-point-now={!focusPhone ? "" : undefined}
            data-point-under={!focusPhone ? "" : undefined}
            onClick={() => onPick?.(step === 3 ? 2 : step)}
          >
            <div className={s.laptopLid}>
              <div className={s.laptopCam} aria-hidden="true" />
              <div className={s.laptopScreen}>
                <div className={s.deviceTopBar}>
                  <div className={s.deviceTitleGroup}>
                    <span className={s.folderChip}>📁 My Drive</span>
                    <span className={s.deviceTitle}>Your Laptop</span>
                  </div>
                  <span
                    className={s.liveStatusPill}
                    data-tone={step === 0 ? "bad" : step === 1 ? "warn" : step === 2 ? "sync" : "ok"}
                  >
                    <i className={s.statusDot} data-pulse={isSyncing ? "true" : undefined} aria-hidden="true" />
                    {step === 0
                      ? "No auto-sync"
                      : step === 1
                        ? "Saved locally"
                        : step === 2
                          ? "Syncing 1 slice"
                          : "All synced ✓"}
                  </span>
                </div>

                <div className={s.laptopBody}>
                  {/* Interactive Pastel File List */}
                  <div className={s.fileList} role="group" aria-label="Laptop Drive files">
                    {INTRO_DOCS.map((item, i) => {
                      const selected = docIdx === i;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          className={s.fileRow}
                          data-tone={item.tone}
                          aria-pressed={selected}
                          onClick={(e) => {
                            e.stopPropagation();
                            pickDoc(i);
                          }}
                        >
                          <span className={s.fileBadge} data-tone={item.tone}>
                            {item.badge}
                          </span>
                          <span className={s.fileInfo}>
                            <b>{step === 0 && selected ? item.painName : item.name}</b>
                            <small>{item.sizeLabel}</small>
                          </span>
                          <span
                            className={s.fileStateTag}
                            data-tone={
                              !selected
                                ? "idle"
                                : step === 0
                                  ? "bad"
                                  : step === 1
                                    ? "warn"
                                    : step === 2
                                      ? "sync"
                                      : "ok"
                            }
                          >
                            {!selected
                              ? "Synced"
                              : step === 0
                                ? "Attach?"
                                : step === 1
                                  ? "Edited"
                                  : step === 2
                                    ? `↑ ${item.sliceMb} MB`
                                    : "Synced ✓"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Step 0: Emailing yourself pain vs Steps 1-3: Tiny-piece auto sync */}
                  {step === 0 ? (
                    <div className={s.painCallout}>
                      <div className={s.painCalloutHead}>
                        <span>📧 Emailing yourself &ldquo;{doc.painName}&rdquo;</span>
                        <span className={s.painSizePill}>{doc.sizeLabel} full</span>
                      </div>
                      <p className={s.painCalloutText}>
                        Fixing 1 tiny typo means re-uploading all <b>{doc.sizeLabel}</b> as an attachment — slow, messy, and easy to lose track of the latest version.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className={s.editBanner}>
                        <span className={s.editBannerTag}>
                          {step === 1 ? "Just saved:" : step === 2 ? "Sending tiny change:" : "Latest copy:"}
                        </span>
                        <span className={s.editBannerLine}>{doc.afterLine}</span>
                      </div>

                      <div className={s.sliceStrip} aria-label="4 file pieces">
                        {[1, 2, 3, 4].map((num) => (
                          <div key={num} className={s.sliceCell} data-state={sliceState(num)}>
                            <b>Piece {num}</b>
                            <span>{sliceLabel(num)}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  <button
                    type="button"
                    className={s.deviceCtaBtn}
                    data-tone={step === 0 ? "dark" : step === 1 ? "warn" : "ok"}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrimaryAction();
                    }}
                  >
                    {step === 0
                      ? `Use Sync Folder · ${doc.actionLabel}`
                      : step === 1
                        ? `Sync Only Changed Slice (${doc.sliceMb} MB) →`
                        : step === 2
                          ? "Check Your Phone →"
                          : "Edit Another File ↺"}
                  </button>
                </div>
              </div>
            </div>
            <div className={s.laptopBase} aria-hidden="true">
              <div className={s.laptopThumbNotch} />
            </div>
          </div>

          {/* MIDDLE: ANIMATED TINY-PIECE SYNC BRIDGE */}
          <div className={s.syncBridge} aria-hidden="true">
            <span
              className={s.bridgePill}
              data-tone={step === 0 ? "bad" : step === 1 ? "warn" : "ok"}
            >
              {step === 0
                ? "Email self"
                : step === 1
                  ? "Auto-watch"
                  : step === 2
                    ? "Only changed slice!"
                    : "Synced ✓"}
            </span>

            <svg className={s.bridgeSvg} width="68" height="44" viewBox="0 0 68 44">
              {/* Background sync track */}
              <path
                d="M 4 22 L 64 22"
                stroke={step === 0 ? "#c96f62" : step === 1 ? "#b7852b" : "#244019"}
                strokeWidth="2.2"
                strokeDasharray={step === 3 ? "none" : "4 3"}
                fill="none"
              />
              {/* Soft cloud badge in center */}
              <path
                d="M 25 22 C 25 18.5 27.6 16 31 16 C 32.1 13.4 35.4 12.6 37.8 14.3 C 40.8 14.3 43 16.7 43 19.8 C 43 22.8 40.7 25 37.8 25 L 28.5 25 C 26.5 25 25 23.7 25 22 Z"
                fill={step === 0 ? "#fce0dc" : step === 1 ? "#fff3d6" : "#e2f2d7"}
                stroke={step === 0 ? "#a8402f" : step === 1 ? "#b7852b" : "#244019"}
                strokeWidth="1.4"
              />
              {step === 0 && (
                <>
                  {/* Slow heavy full-file email block stuck */}
                  <rect x="10" y="30" width="24" height="10" rx="3" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="22" y="37.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#7c271b">
                    {doc.sizeLabel}
                  </text>
                  <text x="48" y="37.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#a8402f">
                    ✕
                  </text>
                </>
              )}
              {step === 1 && (
                <circle cx="12" cy="22" r="4" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5">
                  <animate attributeName="r" values="3.5;5;3.5" dur="1.4s" repeatCount="indefinite" />
                </circle>
              )}
              {step === 2 && (
                <g>
                  {/* Tiny changed slice flying from Laptop -> Phone */}
                  <rect x="-7" y="-5" width="14" height="10" rx="3" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#244019" strokeWidth="1.3" strokeLinecap="round" />
                  <animateMotion dur="1.35s" repeatCount="indefinite" path="M 8 22 L 60 22" />
                </g>
              )}
              {step === 3 && (
                <g>
                  <circle cx="34" cy="20" r="6" fill="#244019" />
                  <path d="M 31.2 20 L 33.2 22 L 37 18" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </g>
              )}
            </svg>

            <span className={s.bridgeSub}>
              {step === 0
                ? "Slow re-upload"
                : step === 1
                  ? "1 of 4 pieces"
                  : step === 2
                    ? `${doc.sliceMb} MB · ~2s`
                    : "75% less data"}
            </span>
          </div>

          {/* RIGHT DEVICE: YOUR PHONE (Matching Drive Folder + Offline Badge) */}
          <div
            className={s.phoneDevice}
            data-focus={focusPhone}
            data-point-now={focusPhone ? "" : undefined}
            data-point-under={focusPhone ? "" : undefined}
            onClick={() => onPick?.(3)}
          >
            <div className={s.phoneNotch} aria-hidden="true" />
            <div className={s.phoneScreen}>
              <div className={s.phoneStatusBar}>
                <span>9:41 · Your Phone</span>
                <span
                  className={s.offlineBadge}
                  data-tone={step === 0 ? "bad" : step === 1 ? "warn" : step === 2 ? "sync" : "ok"}
                >
                  {step === 0
                    ? "Offline · Old"
                    : step === 1
                      ? "Offline ready"
                      : step === 2
                        ? "↓ Getting slice"
                        : "✓ Offline ready"}
                </span>
              </div>

              <div className={s.phoneBody}>
                <div className={s.phoneFolderHead}>
                  <b>My Drive</b>
                  <span>3 files</span>
                </div>

                <div className={s.phoneFileList}>
                  {INTRO_DOCS.map((item, i) => {
                    const selected = docIdx === i;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        className={s.phoneFileRow}
                        data-active={selected}
                        data-synced={selected && isReadyOnPhone}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (selected && isReadyOnPhone) {
                            setPreviewOpen((v) => !v);
                          } else {
                            setDocIdx(i);
                            if (!isReadyOnPhone) onPick?.(3);
                          }
                        }}
                      >
                        <span className={s.fileBadgeSmall} data-tone={item.tone}>
                          {item.badge}
                        </span>
                        <span className={s.phoneFileName}>{item.name}</span>
                        <span
                          className={s.phoneSyncPill}
                          data-tone={
                            !selected
                              ? "idle"
                              : step === 0
                                ? "bad"
                                : step === 1
                                  ? "warn"
                                  : step === 2
                                    ? "sync"
                                    : "ok"
                          }
                        >
                          {!selected
                            ? "Synced"
                            : step === 0
                              ? "Old copy"
                              : step === 1
                                ? "Waiting"
                                : step === 2
                                  ? `+${item.sliceMb} MB`
                                  : "New ✓"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {step === 0 && (
                  <div className={s.phoneStatusBox} data-tone="bad">
                    <b>⚠ Missing latest edit</b>
                    <span>Check email for &ldquo;{doc.painName}&rdquo; or wait minutes for a full download.</span>
                  </div>
                )}

                {step === 1 && (
                  <div className={s.phoneStatusBox} data-tone="warn">
                    <b>Offline copy safe</b>
                    <span>Your laptop edit is saved locally — ready to send just 1 tiny piece.</span>
                  </div>
                )}

                {step === 2 && (
                  <div className={s.phoneStatusBox} data-tone="sync">
                    <b>↓ Pulling only Piece 3 ({doc.sliceMb} MB)</b>
                    <span>Skipping the 3 unchanged pieces so it finishes in ~2 seconds!</span>
                  </div>
                )}

                {isReadyOnPhone && (
                  <div className={s.phoneStatusBox} data-tone="ok" role="status">
                    <div className={s.phoneReadyRow}>
                      <b>{previewOpen ? "Previewing latest:" : `✓ ${doc.syncedToast}`}</b>
                      <span className={s.tapHint}>{previewOpen ? "Hide" : "Tap file"}</span>
                    </div>
                    <span className={s.phonePreviewLine}>{doc.afterLine}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why it helps + Real apps */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>No more final_v2.pdf</span>
              <span className={s.introBenefitPill}>Saves 75% data</span>
              <span className={s.introBenefitPill}>Offline access</span>
              <span className={s.introBenefitPill}>Auto-syncs all devices</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Google Drive</span>
              <span className={s.introAppPill}>Dropbox</span>
              <span className={s.introAppPill}>OneDrive</span>
              <span className={s.introAppPill}>iCloud</span>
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
 * 1. STEP 2 — TWO CORE PILLARS: DELTA BLOCK SYNC vs CHANGE NOTIFY (moments: 2)
 * ========================================================================== */

const DRIVE_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Delta Block Sync",
    icon: "/icons/drive/delta-blocks.jpg",
    badge: "Bandwidth",
    meta: "Split files into 4 MB (Megabyte) chunks, fingerprint each chunk, and upload only the changed blocks.",
    heading: "Delta Block Sync (Bandwidth) — At a glance",
    tag: "4 MB Chunks · 75–90% Less Data",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like replacing one torn page in a 100-page binder instead of photocopying and mailing the entire binder again.",
      },
      {
        label: "What happens",
        text: "The desktop client splits a file into 4 MB (Megabyte) blocks, computes a SHA-256 (Secure Hash Algorithm 256-bit) hash for each, and uploads only missing hashes to Object Storage.",
      },
      {
        label: "Bandwidth & speed",
        text: "Fixing one slide in a 40 MB deck uploads 1 changed 4 MB block instead of 40 MB — a 90% upload reduction and instant resume if Wi-Fi drops.",
      },
      {
        label: "Core guarantee",
        text: "Blocks are immutable and content-addressed by hash, so duplicate blocks are stored once (deduplication) and old versions stay intact.",
      },
    ],
    pro: "Cuts upload bandwidth by up to 90%, enables resumable transfers, and powers effortless file version history.",
    con: "Requires a smart client daemon to watch folders, chunk files, and track local block hashes cleanly.",
  },
  {
    id: "server" as const,
    title: "2 · Change Notify",
    icon: "/icons/drive/sync-arrows.jpg",
    badge: "All Devices",
    meta: "Push tiny metadata change events to every signed-in device so phones pull only new blocks in seconds.",
    heading: "Change Notify (All Devices) — At a glance",
    tag: "Long Polling / WebSockets · ~2s Sync",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a group text saying 'Page 12 changed' — everyone downloads just Page 12 instead of asking 'Any updates?' every second.",
      },
      {
        label: "What happens",
        text: "Once the Metadata Database commits version v4, the Notification Service alerts connected devices over Long Polling or WebSockets.",
      },
      {
        label: "Tiny control plane",
        text: "Notifications carry only a ~200-byte pointer (file ID + version + changed block hashes), never the heavy multi-megabyte file bytes.",
      },
      {
        label: "Offline catch-up",
        text: "A phone that was in Airplane Mode simply sends its last seen sync cursor on reconnect and pulls every missed delta in order.",
      },
    ],
    pro: "Eliminates wasteful client polling loops while keeping laptops, phones, and web tabs synced within seconds.",
    con: "Holding millions of open Long Poll / WebSocket connections requires dedicated stateful gateway servers and heartbeats.",
  },
] as const;

export function DriveSyncPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DRIVE_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DRIVE_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Separate Cloud Storage into two specialized engines: <b>Delta Block Sync</b> (heavy file bytes split into 4 MB chunks) and <b>Change Notify</b> (tiny metadata alerts across all your devices).
        </span>
      </div>

      <div className={s.grid2}>
        {DRIVE_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Delta block sync flow: 40 MB file splits into 4 MB chunks, SHA-256 hashes find 1 changed block, and only that 4 MB block uploads to Object Storage">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 546 59 L 584 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 358 59 L 414 59" />
              </circle>

              {/* File */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Slides.pptx</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">40 MB → 10 chunks</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">4 MB each</text>

              {/* Client Hasher */}
              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">SHA-256 Hasher</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">9 hashes match cloud</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Only Block 7 changed!</text>

              {/* Object Storage */}
              <rect x="414" y="22" width="132" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="480" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Block Store</text>
              <text x="480" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">PUT Block 7 (4 MB)</text>
              <text x="480" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Object Storage</text>

              {/* Result pill */}
              <rect x="584" y="26" width="84" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">90% Saved</text>
              <text x="626" y="71" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">4 MB vs 40</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Change notify flow: Metadata DB commits version 4, Notification Service pushes a 200 byte event to Phone and Tablet, which pull only the changed 4 MB block">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.4s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.8s" path="M 358 76 L 414 86" />
              </circle>

              {/* Meta DB */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Meta DB</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Commit v4 manifest</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Atomic update ✓</text>

              {/* Notify Service */}
              <rect x="210" y="22" width="148" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="284" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Notify Service</text>
              <text x="284" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Long Poll / WebSocket</text>
              <text x="284" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">200 B alert →</text>

              {/* Phone */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="428" y="29" fontSize="10.4" fontWeight="800" fill="#244019">Phone (Online · ~2s Sync ✓)</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Pulls only Block 7 (4 MB) from Block Store</text>

              {/* Tablet */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="428" y="83" fontSize="10.2" fontWeight="800" fill="#1e3568">Tablet (Was Offline · Catch-Up)</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Sends cursor v3 → fetches v4 delta cleanly</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & STORAGE MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Cloud Storage (Drive) interview by locking scope: Upload/download files up to 10 GB (Gigabytes), Delta Block Sync across devices, offline edits with safe conflict handling, version history, and 99.999999999% (11 nines) file durability.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 50M Users",
    state: "50M DAU · 10M Live",
    tone: "ok" as const,
    note: "Assume 50M DAU (Daily Active Users) out of ~500M total accounts, with ~2 devices per user. At any moment, ~10M devices maintain active notification channels waiting for file updates.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Daily Edits",
    state: "~1,150 W/s · 3.5K Peak",
    tone: "warn" as const,
    note: "If each of the 50M DAU (Daily Active Users) creates or edits ~2 files/day → 100M file operations/day ≈ ~1,150 writes/sec average (~3,500 writes/sec peak). Each edit triggers sync downloads on ~2 other devices!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Block Size 4 MB",
    state: "90% Delta Win",
    tone: "ok" as const,
    note: "Why 4 MB (Megabyte) blocks? A 40 MB slide deck splits into 10 chunks. Editing 1 slide uploads only 1 chunk (4 MB) instead of 40 MB — saving 90% bandwidth while keeping metadata rows small (10 hashes per 40 MB file).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Deduplication",
    state: "30–50% Disk Saved",
    tone: "cache" as const,
    note: "Because every block is keyed by its SHA-256 (Secure Hash Algorithm 256-bit) content hash, identical blocks across file versions, copies, or shared folders are stored only once — cutting raw storage by ~40%!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Storage Math",
    state: "~300 PB · 10 TB Meta",
    tone: "db" as const,
    note: "50M active users × ~10 GB average storage = ~500 PB (Petabytes) raw. After ~40% deduplication + compression, Object Storage holds ~300 PB of blocks, while the sharded SQL (Structured Query Language) Metadata DB needs only ~10 TB (Terabytes)!",
    anchor: { x: 340, y: 254 },
  },
];

export function DriveSyncSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 || idx === 3 ? "server" : idx === 2 ? "warn" : idx === 4 ? "cache" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Size a 50M DAU (Daily Active Users) Cloud Drive in 60 seconds: ~1,150 writes/sec, 4 MB (Megabyte) delta blocks, ~40% SHA-256 deduplication savings, ~300 PB (Petabytes) Object Storage, and ~10 TB (Terabytes) Metadata DB.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, 4 MB Blocks &amp; Storage Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Cloud Drive capacity sizing visual covering scope, 50M users, daily edits, 4 MB blocks, deduplication, and 300 PB storage math">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Upload & Download", d: "Resumable transfers up to 10 GB files" },
                    { t: "2. Multi-Device Sync", d: "Auto-sync edits across laptop & phone" },
                    { t: "3. Offline & Conflicts", d: "Edit offline; never overwrite silently" },
                    { t: "4. Version History", d: "Restore previous file snapshots anytime" },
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
                    { t: "11 Nines Durability", d: "Never lose a user's photo or document" },
                    { t: "Bandwidth Efficient", d: "Delta sync uploads only changed 4 MB blocks" },
                    { t: "Strong Meta Consistency", d: "All devices see the exact same version tree" },
                    { t: "Low Sync Latency", d: "Notify active devices within ~2 seconds" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 50M USERS */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="46" fontSize="12.4" fontWeight="800" fill="#244019">User Scale: 50M Daily Active Users Across ~100M Devices</text>

                  {[
                    { title: "500M Total", sub: "Registered accounts", detail: "Mostly cold files", x: 40, fill: "#dfebf9", stroke: "#1e3568" },
                    { title: "50M DAU", sub: "Daily Active Users", detail: "~2 devices each", x: 248, fill: "#e2f2d7", stroke: "#244019" },
                    { title: "10M Live", sub: "Concurrent sockets", detail: "Waiting for alerts", x: 456, fill: "#fff3d6", stroke: "#b7852b" },
                  ].map((box) => (
                    <g key={box.title}>
                      <rect x={box.x} y="66" width="184" height="92" rx="13" fill={box.fill} stroke={box.stroke} strokeWidth="1.8" />
                      <text x={box.x + 92} y="96" textAnchor="middle" fontSize="15" fontWeight="900" fill={box.stroke}>{box.title}</text>
                      <text x={box.x + 92} y="118" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">{box.sub}</text>
                      <text x={box.x + 92} y="138" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">{box.detail}</text>
                    </g>
                  ))}

                  <rect x="40" y="176" width="600" height="56" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.5" />
                  <text x="58" y="200" fontSize="10.8" fontWeight="800" fill="#2a2622">Key Architectural Consequence:</text>
                  <text x="58" y="218" fontSize="9.5" fontWeight="700" fill="#4f473f">
                    10M live devices cannot poll the Metadata DB every second — we need a dedicated Notification Service!
                  </text>
                </>
              )}

              {/* STEP 3: DAILY EDITS */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="45" fontSize="12.4" fontWeight="800" fill="#6b4910">Daily Edit Traffic: 100M File Ops/Day → 3× Peak Spikes</text>

                  {/* Avg write bar */}
                  <text x="40" y="86" fontSize="10.8" fontWeight="800" fill="#1e3568">Average Writes</text>
                  <rect x="180" y="68" width="456" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="180" y="68" width="150" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="342" y="86" fontSize="10" fontWeight="800" fill="#1e3568">~1,150 writes/sec (100M ÷ 86,400s)</text>

                  {/* Peak write bar */}
                  <text x="40" y="134" fontSize="10.8" fontWeight="800" fill="#6b4910">Peak Writes (3×)</text>
                  <rect x="180" y="116" width="456" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="180" y="116" width="320" height="28" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="340" y="134" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">~3,500 writes/sec (9 AM office burst)</text>

                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 190 130 L 490 130" />
                  </circle>

                  {/* Fanout card */}
                  <rect x="40" y="166" width="596" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="58" y="190" fontSize="10.8" fontWeight="800" fill="#244019">Sync Read Fanout (~2–3× Writes)</text>
                  <text x="58" y="210" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Every upload on a laptop triggers delta downloads on the user&apos;s phone + shared team members → keep Block Store off the API servers using Pre-Signed URLs!
                  </text>
                </>
              )}

              {/* STEP 4: BLOCK SIZE 4 MB */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">4 MB Block Sweet Spot: Upload 4 MB Instead of 40 MB (90% Saved)</text>

                  {/* 10 blocks of 4 MB */}
                  {Array.from({ length: 10 }, (_, bi) => {
                    const changed = bi === 6;
                    const x = 40 + bi * 60;
                    return (
                      <g key={bi}>
                        <rect
                          x={x}
                          y="64"
                          width="52"
                          height="56"
                          rx="9"
                          fill={changed ? "#e2f2d7" : "#fbfaf7"}
                          stroke={changed ? "#244019" : "#cdbfab"}
                          strokeWidth={changed ? "2.2" : "1.3"}
                        />
                        <text x={x + 26} y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill={changed ? "#244019" : "#6f665c"}>
                          B{bi + 1}
                        </text>
                        <text x={x + 26} y="106" textAnchor="middle" fontSize="8.4" fontWeight="800" fill={changed ? "#244019" : "#8c8277"}>
                          {changed ? "↑ 4 MB" : "Skip"}
                        </text>
                      </g>
                    );
                  })}

                  <rect x="40" y="142" width="188" height="88" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="54" y="164" fontSize="10.4" fontWeight="800" fill="#7c271b">Too Small (64 KB)</text>
                  <text x="54" y="184" fontSize="9.1" fontWeight="700" fill="#4f473f">640 DB rows per 40 MB file!</text>
                  <text x="54" y="202" fontSize="9.1" fontWeight="700" fill="#7c271b">Metadata DB explodes ✕</text>

                  <rect x="246" y="142" width="188" height="88" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="260" y="164" fontSize="10.4" fontWeight="800" fill="#244019">Sweet Spot (4 MB ✓)</text>
                  <text x="260" y="184" fontSize="9.1" fontWeight="700" fill="#2a2622">Only 10 rows per 40 MB file</text>
                  <text x="260" y="202" fontSize="9.1" fontWeight="800" fill="#244019">Fast delta + clean metadata</text>

                  <rect x="452" y="142" width="188" height="88" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="466" y="164" fontSize="10.4" fontWeight="800" fill="#6b4910">Too Big (64 MB)</text>
                  <text x="466" y="184" fontSize="9.1" fontWeight="700" fill="#4f473f">1-line edit uploads whole file</text>
                  <text x="466" y="202" fontSize="9.1" fontWeight="700" fill="#6b4910">Wastes Wi-Fi &amp; retries ✕</text>
                </>
              )}

              {/* STEP 5: DEDUPLICATION */}
              {idx === 4 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 226 92 L 320 128" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 226 178 L 320 142" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 452 135 L 516 135" stroke="#7b2541" strokeWidth="2.2" fill="none" />
                  <circle r="4.1" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 452 135 L 516 135" />
                  </circle>

                  <rect x="20" y="22" width="640" height="32" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.4" />
                  <text x="340" y="42" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7b2541">
                    Content-Addressed Deduplication: Same SHA-256 Hash = Stored Once!
                  </text>

                  <rect x="20" y="68" width="206" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="36" y="92" fontSize="10.8" fontWeight="800" fill="#1e3568">Slides_v1.pptx</text>
                  <text x="36" y="112" fontSize="9.1" fontWeight="700" fill="#4f473f">Blocks: [h1, h2, h3, h4]</text>

                  <rect x="20" y="148" width="206" height="62" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="36" y="172" fontSize="10.8" fontWeight="800" fill="#4f3285">Slides_v2.pptx (Edited)</text>
                  <text x="36" y="192" fontSize="9.1" fontWeight="700" fill="#4f473f">Blocks: [h1, h2, h3&apos;, h4]</text>

                  <rect x="320" y="96" width="132" height="78" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="386" y="124" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Hash Index</text>
                  <text x="386" y="142" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">h1, h2, h4 exist!</text>
                  <text x="386" y="159" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Store only h3&apos; ✓</text>

                  <rect x="516" y="76" width="144" height="118" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="588" y="104" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Object Store</text>
                  <text x="588" y="126" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">5 blocks total</text>
                  <text x="588" y="144" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">(not 8 blocks!)</text>
                  <text x="588" y="170" textAnchor="middle" fontSize="10" fontWeight="900" fill="#244019">~40% Disk Saved</text>
                </>
              )}

              {/* STEP 6: STORAGE MATH */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Total Storage Math: ~300 PB Object Store + ~10 TB Meta DB</text>

                  <rect x="40" y="64" width="166" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="123" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">50M Users</text>
                  <text x="123" y="107" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">× 10 GB avg used</text>

                  <text x="226" y="99" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="246" y="64" width="152" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="322" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">500 PB Raw</text>
                  <text x="322" y="107" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">−40% dedup/gzip</text>

                  <text x="418" y="99" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">→</text>

                  <rect x="438" y="64" width="202" height="60" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="539" y="88" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#244019">~300 PB Blobs ✓</text>
                  <text x="539" y="107" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Hot + Cold Object Tiers</text>

                  <rect x="40" y="148" width="290" height="82" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="56" y="172" fontSize="10.8" fontWeight="800" fill="#4f3285">Metadata DB (~10 TB Total)</text>
                  <text x="56" y="192" fontSize="9.2" fontWeight="700" fill="#4f473f">File paths, versions, permissions, block lists</text>
                  <text x="56" y="210" fontSize="9.2" fontWeight="800" fill="#4f3285">Sharded SQL by user_id / workspace_id</text>

                  <rect x="350" y="148" width="290" height="82" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
                  <text x="366" y="172" fontSize="10.8" fontWeight="800" fill="#7b2541">Why Split Meta vs Blobs?</text>
                  <text x="366" y="192" fontSize="9.2" fontWeight="700" fill="#4f473f">Meta DB stays tiny &amp; strongly consistent</text>
                  <text x="366" y="210" fontSize="9.2" fontWeight="800" fill="#7b2541">Object Store scales infinitely &amp; cheaply ✓</text>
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Users &amp; Scope</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />4 MB Blocks</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />SHA-256 Dedup</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />300 PB + 10 TB</span>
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
 * 3. STEP 4 — ARCHITECTURE EVOLUTION & CONFLICT SAFETY (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Naive Full Upload",
    state: "40 MB Every Save ✕",
    tone: "bad" as const,
    status: "40 MB ⚠",
    note: "Naive approach: Client sends the entire 40 MB file through the API (Application Programming Interface) server on every typo fix. It saturates app server RAM, wastes user Wi-Fi, and breaks if the connection drops at 95%.",
    anchor: { x: 80, y: 20 },
  },
  {
    pill: "2 · Chunk & Hash",
    state: "4 MB SHA-256 Delta",
    tone: "warn" as const,
    status: "4 MB Only",
    note: "Add a Client Chunker & Watcher: split the file into 4 MB blocks, hash each with SHA-256, and send the hash list to the API server. The server replies with only the missing hashes (e.g., Block 7)!",
    anchor: { x: 80, y: 20 },
  },
  {
    pill: "3 · Block Store",
    state: "Direct S3 Pre-Signed",
    tone: "ok" as const,
    status: "Direct S3 ✓",
    note: "Never stream gigabytes through stateless API servers! API issues a short-lived Pre-Signed URL (Uniform Resource Locator) so the client uploads Block 7 directly to Object Storage (Amazon S3 / GCS) with 11-nines durability.",
    anchor: { x: 530, y: 18 },
  },
  {
    pill: "4 · Meta DB & Versions",
    state: "Atomic v4 Commit",
    tone: "db" as const,
    status: "v3 → v4 ✓",
    note: "Once Block 7 finishes uploading, the client commits the new manifest [h1..h7'..h10] to the Metadata Service. The sharded SQL (Structured Query Language) Metadata DB atomically bumps version v3 → v4 and keeps v3 for Version History.",
    anchor: { x: 530, y: 100 },
  },
  {
    pill: "5 · Notify Service",
    state: "~2s All-Device Push",
    tone: "ok" as const,
    status: "~2s Sync ✓",
    note: "Metadata Service emits a tiny change event to the Notification Service. Connected phones and laptops receive the alert over Long Polling or WebSockets and fetch only Block 7 directly from Object Storage / CDN.",
    anchor: { x: 530, y: 254 },
  },
  {
    pill: "6 · Conflict Copy",
    state: "Zero Lost Edits",
    tone: "bad" as const,
    status: "v3 Conflict!",
    note: "What if Laptop and Phone both edit v3 offline? Laptop commits v3 → v4 first. When Phone reconnects with base_version=v3, Optimistic Concurrency Control detects the mismatch and saves 'Slides (Conflict Copy).pptx' — zero work lost!",
    anchor: { x: 530, y: 100 },
  },
];

export function DriveSyncArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
  const hasChunk = idx >= 1;
  const hasBlockStore = idx >= 2;
  const hasMeta = idx >= 3;
  const hasNotify = idx >= 4;
  const isConflict = idx === 5;

  const badgeTone =
    idx === 0 || idx === 5 ? "bad" : idx === 1 ? "warn" : idx === 2 || idx === 4 ? "server" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Architecture</span>
        <span>
          Evolve Cloud Storage step by step: from a naive 40 MB upload to 4 MB Client Chunking, direct Pre-Signed Object Storage, atomic SQL Metadata Versions, Long-Poll Notifications, and safe Conflict Copies.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Cloud Drive Sync Architecture</span>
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
            <svg className={s.svg} viewBox="0 0 680 272" role="img" aria-label="Cloud Drive architecture showing Sync Client, API and Metadata Service, Object Block Store, SQL Metadata DB, and Notification Service">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE nodes */}
              {/* Client -> API Server */}
              <path d="M 142 132 L 194 132" stroke={isNaive ? "#a8402f" : "#1e3568"} strokeWidth="2.4" fill="none" />
              {/* Direct Client -> Block Store bypass arc when hasBlockStore */}
              <path
                d="M 80 62 L 80 34 L 404 34"
                stroke={hasBlockStore ? "#244019" : "#d6cfc4"}
                strokeWidth={hasBlockStore ? "2.4" : "1.4"}
                strokeDasharray={hasBlockStore ? undefined : "4 4"}
                fill="none"
              />
              {/* API -> Block Store (presign) */}
              <path
                d="M 326 100 L 366 100 L 366 56 L 404 56"
                stroke={isNaive ? "#a8402f" : "#b7852b"}
                strokeWidth={isNaive ? "2.4" : "1.8"}
                strokeDasharray={isNaive ? undefined : "4 3"}
                fill="none"
              />
              {/* API -> Meta DB */}
              <path
                d="M 326 132 L 404 132"
                stroke={hasMeta ? (isConflict ? "#a8402f" : "#4f3285") : "#d6cfc4"}
                strokeWidth={hasMeta ? "2.4" : "1.5"}
                fill="none"
              />
              {/* API -> Notify Service */}
              <path
                d="M 326 164 L 366 164 L 366 216 L 404 216"
                stroke={hasNotify ? "#244019" : "#d6cfc4"}
                strokeWidth={hasNotify ? "2.4" : "1.5"}
                fill="none"
              />

              {/* Animated packets */}
              <circle r="4.2" fill={isNaive ? "#a8402f" : "#1e3568"} stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" path="M 142 132 L 194 132" />
              </circle>
              {hasBlockStore && (
                <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s" path="M 80 62 L 80 34 L 404 34" />
                </circle>
              )}
              {hasMeta && (
                <circle r="4.1" fill={isConflict ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {hasNotify && (
                <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 326 164 L 366 164 L 366 216 L 404 216" />
                </circle>
              )}

              {/* Left: Sync Client */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={isNaive ? "#fce0dc" : hasChunk ? "#dfebf9" : "#dfebf9"}
                stroke={isNaive ? "#a8402f" : "#2a2622"}
                strokeWidth={idx <= 1 ? "2.2" : "1.8"}
              />
              <image href="/icons/drive/delta-blocks.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={isNaive ? "#7c271b" : "#1e3568"}>
                {hasChunk ? "Sync Client" : "Naive Client"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke={isNaive ? "#a8402f" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={isNaive ? "#7c271b" : "#1e3568"}>
                {hasChunk ? "4 MB + SHA-256" : "Full 40 MB PUT"}
              </text>

              {/* Center: API & Sync Service */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">Sync API</text>
              <rect
                x="206"
                y="160"
                width="108"
                height="30"
                rx="9"
                fill={isNaive || isConflict ? "#fce0dc" : "#e2f2d7"}
                stroke={isNaive || isConflict ? "#a8402f" : "#244019"}
                strokeWidth="1.3"
              />
              <text x="260" y="179" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={isNaive || isConflict ? "#a8402f" : "#244019"}>
                {step.status}
              </text>

              {/* Top-Right: Object Block Store */}
              <g opacity={hasBlockStore || isNaive ? 1 : 0.42}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill={isNaive ? "#fce0dc" : "#e2f2d7"}
                  stroke={isNaive ? "#a8402f" : "#244019"}
                  strokeWidth={idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill={isNaive ? "#7c271b" : "#244019"}>
                  {isNaive ? "Blob Server (Overloaded ✕)" : "Object Block Store (S3 / GCS)"}
                </text>
                <text x="420" y="60" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  {isNaive
                    ? "Receives full 40 MB through API server"
                    : "Direct Pre-Signed PUT · Immutable 4 MB chunks"}
                </text>
              </g>

              {/* Middle-Right: Metadata DB & Versions */}
              <g opacity={hasMeta ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="68"
                  rx="14"
                  fill={isConflict ? "#fce0dc" : "#f2eaf9"}
                  stroke={isConflict ? "#a8402f" : "#4f3285"}
                  strokeWidth={idx === 3 || isConflict ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill={isConflict ? "#7c271b" : "#4f3285"}>
                  {isConflict ? "Conflict Detected (base v3 ≠ v4)!" : "SQL Metadata DB & Versions"}
                </text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  {isConflict
                    ? "Saves 'Slides (Conflict Copy).pptx' — zero data loss ✓"
                    : "Atomic manifest [h1..h7'..h10] · v3 → v4"}
                </text>
              </g>

              {/* Bottom-Right: Notification Service */}
              <g opacity={hasNotify ? 1 : 0.36}>
                <rect
                  x="404"
                  y="180"
                  width="258"
                  height="72"
                  rx="14"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="204" fontSize="11.4" fontWeight="800" fill="#6b4910">
                  Notification Service (10M Live)
                </text>
                <text x="420" y="222" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  Long Poll / WebSocket → Phone pulls Block 7
                </text>
                <text x="420" y="238" fontSize="8.8" fontWeight="800" fill="#244019">
                  Offline devices catch up via sync cursor ✓
                </text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Architecture steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />4 MB Chunker</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Direct S3 Blobs</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />SQL Versions</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Notify Push</span>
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
    pill: "1/4 · Block Size",
    state: "4 MB Sweet Spot",
    tone: "info" as const,
    title: "1/4 · Block Size (64 KB vs 4 MB)",
    sub: "Metadata overhead vs delta savings",
    points: [
      "Tiny blocks (64 KB): 64× more DB rows & hash calls",
      "Huge blocks (64 MB): small edits re-upload too much",
      "4 MB chunks balance fast deltas & lean metadata",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Choosing block size is a classic trade-off: 64 KB blocks maximize delta savings but flood your Metadata DB with millions of tiny rows. 4 MB (Megabyte) chunks (used by Dropbox) keep metadata compact while still saving ~90% bandwidth on large file edits.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Cold vs Hot Storage",
    state: "Tiered Cost Savings",
    tone: "ok" as const,
    title: "2/4 · Cold vs Hot Storage Tiers",
    sub: "Cut 300 PB cloud bill by 70%",
    points: [
      "Hot tier (Standard S3): instant reads for recent files",
      "Cold tier (Glacier / Archive): 5–10× cheaper per GB",
      "Auto-tier old versions untouched for 90+ days",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Over 80% of stored files and old version snapshots are rarely opened after 90 days. Lifecycle policies automatically move cold blocks from Hot Standard Object Storage to Cold Archive tiers, slashing the 300 PB (Petabyte) storage bill dramatically.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Offline Conflicts",
    state: "Conflict Copy Wins",
    tone: "warn" as const,
    title: "3/4 · Offline Conflict Resolution",
    sub: "Last-Write-Wins vs Conflict Copy",
    points: [
      "Last-Write-Wins silently deletes offline work ✕",
      "Optimistic lock checks base_version on commit",
      "Save Conflict Copy so user merges safely ✓",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "For arbitrary binary files (PDFs, Slides, Videos), auto-merging is impossible and Last-Write-Wins destroys work. Checking base_version on commit and creating 'Slides (Conflict Copy).pptx' guarantees zero silent data loss.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Dedup Privacy",
    state: "Per-User vs Global",
    tone: "db" as const,
    title: "4/4 · Deduplication Privacy",
    sub: "Disk savings vs security leaks",
    points: [
      "Global cross-user dedup saves maximum storage",
      "Risk: timing attack reveals if another user has a file",
      "Per-user / per-org dedup + envelope encryption ✓",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Cross-user deduplication can leak whether someone else uploaded a sensitive file (a side-channel attack when the server skips uploading a known hash). Scoped per-user or per-organization deduplication with client-side or envelope encryption keeps privacy airtight.",
    anchor: { x: 505, y: 256 },
  },
];

export function DriveSyncTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 Cloud Storage trade-offs interviewers always test: 4 MB Block Size, Hot vs Cold Object Tiers, Safe Offline Conflict Copies, and Deduplication Privacy.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Cloud Drive Trade-Offs</span>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Block Size, Cold vs Hot Storage, Offline Conflicts, and Deduplication Privacy">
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
 * 5. STEP 6 — CHOOSE THE RIGHT SYNC PROFILE (moments: 4)
 * ========================================================================== */

const DRIVE_CHOOSE_CASES = [
  {
    id: "team-docs",
    title: "1 · Team Docs",
    signal: "Shared decks & spreadsheets edited daily across laptops & phones",
    winner: "delta" as const,
    winnerTone: "server" as const,
    winnerLabel: "4 MB Delta + Notify",
    winnerTools: "4 MB Chunks · SQL Meta · Long Poll",
    why: "Frequent small edits on shared files shine with 4 MB delta chunking, instant Long-Poll / WebSocket notifications, atomic version history, and Conflict Copies for offline edits.",
    switchLater: "Add CRDT (Conflict-free Replicated Data Type) or Operational Transformation if users need live multi-cursor typing inside the same document.",
    deltaNote: "Winner! Fast 4 MB deltas + instant device push",
    coldNote: "Too slow for active files edited every hour",
    localNote: "Binary decks (.pptx) cannot auto-merge via CRDT",
  },
  {
    id: "video-backup",
    title: "2 · Huge Video Backup",
    signal: "Multi-gigabyte 4K raw footage archived once, rarely edited",
    winner: "cold" as const,
    winnerTone: "client" as const,
    winnerLabel: "Big Chunks + Cold Tier",
    winnerTools: "16–64 MB Multipart · S3 Glacier",
    why: "Large immutable video files rarely need fine-grained delta diffs. Use larger 16–64 MB resumable multipart chunks to maximize throughput, then lifecycle-tier into Cold Archive storage to cut cost by 70%+.",
    switchLater: "Keep a lightweight proxy/thumbnail in Hot Storage + CDN (Content Delivery Network) if editors preview clips frequently.",
    deltaNote: "4 MB creates too many metadata rows for 50 GB videos",
    coldNote: "Winner! High throughput + 70% cheaper archive",
    localNote: "Raw 4K footage does not fit on phone local storage",
  },
  {
    id: "mobile-photos",
    title: "3 · Mobile Photos",
    signal: "Billions of immutable camera uploads viewed across devices",
    winner: "delta" as const,
    winnerTone: "warn" as const,
    winnerLabel: "SHA-256 Dedup + CDN",
    winnerTools: "Content Hash · Pre-Signed S3 · CDN",
    why: "Photos are written once and read many times. Hashing prevents duplicate camera-roll uploads, Pre-Signed URLs offload uploads to Object Storage, and a CDN (Content Delivery Network) serves resized thumbnails globally.",
    switchLater: "Move original RAW photos older than 1 year to Infrequent Access storage while keeping fast thumbnails on Hot CDN edge.",
    deltaNote: "Winner! Zero duplicate uploads + fast CDN views",
    coldNote: "Cold archive breaks instant photo-grid scrolling",
    localNote: "Users expect full cloud library beyond phone disk",
  },
  {
    id: "local-notes",
    title: "4 · Local-First Notes",
    signal: "Plain-text / Markdown notes edited offline on flights & subways",
    winner: "local" as const,
    winnerTone: "db" as const,
    winnerLabel: "Offline Queue + CRDT",
    winnerTools: "Local Disk · Sync Queue · Auto-Merge",
    why: "Structured text notes are tiny and frequently edited offline. Writing locally first gives 0 ms UI latency, and syncing via an offline queue with CRDT (Conflict-free Replicated Data Type) merges edits without creating ugly Conflict Copies.",
    switchLater: "Fall back to 4 MB Object Store blobs for embedded images and PDF attachments inside notes.",
    deltaNote: "Conflict Copies are annoying for tiny text notes",
    coldNote: "Archive latency breaks instant note search",
    localNote: "Winner! 0 ms offline edits + seamless text merge",
  },
] as const;

export function DriveSyncChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DRIVE_CHOOSE_CASES.length - 1);
  const c = DRIVE_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "delta",
      label: "4 MB Delta Sync + SHA-256 + Notify",
      icon: "/icons/drive/delta-blocks.jpg",
      y: 18,
      note: c.deltaNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "delta",
    },
    {
      key: "cold",
      label: "Large Multipart Chunks + Cold Tier",
      icon: "/icons/storage/object-bucket.jpg",
      y: 74,
      note: c.coldNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "cold",
    },
    {
      key: "local",
      label: "Local-First Queue + CRDT Merge",
      icon: "/icons/drive/sync-arrows.jpg",
      y: 130,
      note: c.localNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "local",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Cloud Storage workloads to the winning chunking, storage tier, and conflict-handling pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {DRIVE_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning cloud storage sync pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires painted BEFORE lanes */}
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
    say: "Point at the Cloud Drive Hub: Start by sizing 50M DAU (~1,150 writes/sec, ~300 PB Object Storage, ~10 TB SQL Metadata DB), then walk the 3 branches — Delta Block Sync, Fast Multi-Device Sync, and Offline Conflicts & Storage Cost.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Tiny Edit Cost",
    say: "Point at Branch 1 (Delta Block Sync): Split files into 4 MB chunks and hash each with SHA-256. The client asks the API which hashes are missing and uploads only the changed 4 MB block directly to Object Storage via a Pre-Signed URL — saving 90% bandwidth on a 40 MB slide edit!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Offline Conflict",
    say: "Point at Branch 3 (Conflicts & Cost): Never silently overwrite offline edits! Use Optimistic Concurrency Control on base_version in the SQL Metadata DB. If Laptop already bumped v3 → v4, Phone's v3 commit is saved as 'Slides (Conflict Copy).pptx' so zero work is lost.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q3 · Fast Sync Alert",
    say: "Point at Branch 2 (Fast Sync Alert): After the Metadata DB commits v4, the Notification Service pushes a tiny ~200-byte event over Long Polling or WebSockets to online devices (~2s sync). Offline devices simply send their last cursor on reconnect to pull missed deltas.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Save Storage",
    say: "Point at Branch 3 (Save Storage): Combine content-addressed SHA-256 deduplication (~40% savings across versions and copies, scoped per-user/org for privacy), gzip compression, and lifecycle rules moving cold files untouched for 90+ days to Cold Archive tiers.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you avoid re-uploading a 40 MB file for a 1-line typo?",
    a: "Chunk into 4 MB blocks, SHA-256 hash locally, upload only changed blocks directly to Object Storage via Pre-Signed URLs (90% bandwidth saved).",
  },
  {
    tab: 2,
    q: "Q2 · What if a laptop and phone both edit the same file offline?",
    a: "Check base_version atomically in SQL Metadata DB; first write wins v4, second saves a Conflict Copy so neither user loses work.",
  },
  {
    tab: 3,
    q: "Q3 · How do other devices get the update in 2 seconds without polling?",
    a: "Metadata commits trigger a dedicated Notification Service (Long Polling / WebSockets) sending tiny change pointers; clients fetch only new blocks.",
  },
  {
    tab: 4,
    q: "Q4 · How do you keep a 300 PB storage bill under control?",
    a: "SHA-256 deduplication (scoped per-user/org for privacy), block compression, and auto-tiering 90+ day untouched versions to Cold Archive storage.",
  },
] as const;

const PITCH_30S =
  "A Cloud Storage (Drive) system for 50M DAU (Daily Active Users) separates heavy file bytes (~300 PB in Object Storage) from tiny strongly consistent file metadata (~10 TB in a sharded SQL database). On every save, the client splits files into 4 MB (Megabyte) chunks, hashes each with SHA-256 (Secure Hash Algorithm 256-bit), and uploads only missing blocks directly to Object Storage via Pre-Signed URLs — cutting bandwidth by up to 90% and powering resumable uploads. Once committed as a new atomic version in the Metadata DB, a Notification Service pushes tiny change alerts over Long Polling or WebSockets so other devices pull only the changed blocks within seconds. Finally, Optimistic Concurrency Control protects offline edits by saving Conflict Copies, while scoped deduplication and Cold Archive tiering keep storage costs lean.";

const MEMORY_PILLS = [
  "50M DAU · ~300 PB Blobs · ~10 TB SQL Meta",
  "4 MB Chunks + SHA-256 = 90% Delta Savings",
  "Pre-Signed URLs = Direct S3 Upload",
  "Atomic Manifests = Free Version History",
  "Long Poll / WebSocket = ~2s Device Sync",
  "Offline Edit Mismatch → Safe Conflict Copy",
];

export function DriveSyncInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showDelta = idx === 0 || idx === 1;
  const showNotify = idx === 0 || idx === 3;
  const showCost = idx === 0 || idx === 2 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Cloud Drive whiteboard: connect the core hub to Delta Block Sync (4 MB + SHA-256), Fast Multi-Device Sync (Meta DB + Notify), and Conflicts &amp; Cost (Conflict Copies + Dedup + Cold Tiers).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Cloud Drive hub to Delta Block Sync, Fast Multi-Device Sync, and Conflicts and Storage Cost">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Cloud Drive Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/drive/delta-blocks.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Cloud Drive</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">50M DAU · 4 MB Blocks</text>

          {/* Wires painted BEFORE branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showDelta ? "#b7852b" : "#d6cfc4"} strokeWidth={showDelta ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showNotify ? "#244019" : "#d6cfc4"} strokeWidth={showNotify ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showCost ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showCost ? "2.4" : "1.5"}
            strokeDasharray={idx === 2 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets */}
          {showDelta && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showNotify && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showCost && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Branch 1: Delta Block Sync */}
          <g opacity={showDelta ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/drive/delta-blocks.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Delta Block Sync</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">4 MB Chunks · SHA-256 · Pre-Signed S3</text>
          </g>

          {/* Branch 2: Fast Multi-Device Sync */}
          <g opacity={showNotify ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/drive/sync-arrows.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Fast Multi-Device Sync</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">SQL Versions · Long Poll / WebSocket</text>
          </g>

          {/* Branch 3: Conflicts & Cost */}
          <g opacity={showCost ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 2 || idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/object-bucket.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Conflicts &amp; Cost</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Conflict Copy · Dedup · Cold Archive</text>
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
          <span>50M DAU, ~1,150 W/s, 4 MB blocks, ~300 PB Object Store, ~10 TB SQL Metadata DB.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Data &amp; Meta</small>
          <span>SHA-256 delta chunks upload directly to S3; SQL commits versions and pushes Notify alerts.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Edge Cases</small>
          <span>Save Conflict Copies on offline mismatch, scope dedup for privacy, and tier cold files.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I split heavy 4 MB content-addressed blocks in Object Storage from tiny strongly consistent file manifests in sharded SQL, upload only changed hashes via Pre-Signed URLs, push ~2s updates via Long Polling, and preserve offline edits with Conflict Copies.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will store the whole file blob inside PostgreSQL, let every client poll every second for changes, and use Last-Write-Wins when two devices edit offline.&rdquo;
        </div>
      </div>
    </div>
  );
}
