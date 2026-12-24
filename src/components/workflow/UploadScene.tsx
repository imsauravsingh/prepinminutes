"use client";

/*
 * Bespoke white-stage visual scenes for Design a File Upload Service:
 *   0. UploadIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Pick a File, Smart Upload, Ready & Share
 *   1. UploadPillarsScene   (Step 2, moments: 2) — Control Plane (Ticket) vs Data Plane (Bytes) + At a glance 4-pointer card + animated mini overview SVG
 *   2. UploadSizingScene    (Step 3, moments: 6) — Scope, Why Skip App, Presigned URL, Multipart Chunks, Resume & Checksum, Async Workers
 *   3. UploadArchScene      (Step 5, moments: 6) — Naive Proxy, Presigned Pass, Multipart 5 MB, Resume Check, Virus & Thumb, CDN Serve
 *   4. UploadTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: Small vs Huge, Orphan Cleanup, Security Checks, Storage Tiers
 *   5. UploadChooseScene    (Step 7, moments: 4) — Profile Avatar, 10 GB Video, Medical PDF, Mobile Drop-Out
 *   6. UploadInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./UploadScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A FILE UPLOAD SERVICE? (Camera Roll Phone ↔ Chunk Bridge ↔ Cloud Vault)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Pick a File", "3 · Smart Upload", "4 · Ready & Share"] as const;

const INTRO_FILES = [
  {
    chip: "Video · 2 GB",
    fileName: "trip-4k.mp4",
    size: "2 GB",
    kind: "4K Video",
    meta: "08:24 · 4K",
    shareUrl: "drop.app/f/tr4k",
    friendNote: "Watch our beach vacation clip!",
    overEmailLimit: true,
    thumbKind: "video" as const,
  },
  {
    chip: "PDF · 40 MB",
    fileName: "q4-report.pdf",
    size: "40 MB",
    kind: "Document",
    meta: "28 pages",
    shareUrl: "drop.app/f/q4rp",
    friendNote: "Full Q4 slides & charts inside:",
    overEmailLimit: true,
    thumbKind: "doc" as const,
  },
  {
    chip: "Photo · 2 MB",
    fileName: "avatar.jpg",
    size: "2 MB",
    kind: "Photo",
    meta: "2048 × 2048",
    shareUrl: "drop.app/f/av2m",
    friendNote: "Here is my new profile picture!",
    overEmailLimit: false,
    thumbKind: "photo" as const,
  },
] as const;

const CHUNK_IDS = ["1/4", "2/4", "3/4", "4/4"] as const;

function MediaThumbCanvas({
  kind,
  fileName,
  size,
  meta,
  step,
  isPaused,
  isUploaded,
  wifiDrop,
}: {
  kind: "video" | "doc" | "photo";
  fileName: string;
  size: string;
  meta: string;
  step: number;
  isPaused: boolean;
  isUploaded: boolean;
  wifiDrop: boolean;
}) {
  return (
    <svg
      className={s.mediaCanvas}
      viewBox="0 0 264 118"
      role="img"
      aria-label={`Camera roll preview of ${fileName} (${size})`}
    >
      {/* Background per media kind */}
      {kind === "video" && (
        <>
          <rect x="0" y="0" width="264" height="118" fill="#dfebf9" />
          {/* Warm sunset sun */}
          <circle cx="196" cy="34" r="19" fill="#fff3d6" stroke="#e2c179" strokeWidth="1.4" />
          {/* Soft clouds */}
          <rect x="26" y="20" width="44" height="13" rx="6.5" fill="#fff" opacity="0.85" />
          <rect x="116" y="16" width="38" height="11" rx="5.5" fill="#fff" opacity="0.78" />
          {/* Pastel ocean & sandy beach */}
          <path d="M 0 68 Q 66 56 132 68 T 264 66 L 264 118 L 0 118 Z" fill="#b8d5f2" />
          <path d="M 0 86 Q 82 76 164 88 T 264 84 L 264 118 L 0 118 Z" fill="#fff3d6" />
          <path d="M 18 76 Q 48 72 78 76" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M 148 74 Q 182 70 216 74" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
          {/* Play badge */}
          <g transform="translate(132, 54)">
            <circle r="16" fill="#2a2622" opacity="0.88" />
            <polygon points="-4,-7 9,0 -4,7" fill="#fff" />
          </g>
        </>
      )}

      {kind === "doc" && (
        <>
          <rect x="0" y="0" width="264" height="118" fill="#f5f1e8" />
          <rect x="52" y="12" width="160" height="94" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
          <rect x="66" y="24" width="68" height="7" rx="3.5" fill="#1e3568" />
          <rect x="66" y="37" width="128" height="4.5" rx="2.2" fill="#d7cbba" />
          <rect x="66" y="46" width="104" height="4.5" rx="2.2" fill="#d7cbba" />
          {/* Mini pastel bar chart */}
          <rect x="68" y="76" width="18" height="18" rx="3" fill="#dfebf9" stroke="#1e3568" strokeWidth="1" />
          <rect x="94" y="64" width="18" height="30" rx="3" fill="#fff3d6" stroke="#6b4910" strokeWidth="1" />
          <rect x="120" y="56" width="18" height="38" rx="3" fill="#e2f2d7" stroke="#244019" strokeWidth="1" />
          <rect x="146" y="68" width="18" height="26" rx="3" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1" />
          <rect x="172" y="60" width="18" height="34" rx="3" fill="#e2f2d7" stroke="#244019" strokeWidth="1" />
        </>
      )}

      {kind === "photo" && (
        <>
          <rect x="0" y="0" width="264" height="118" fill="#f2eaf9" />
          <circle cx="132" cy="59" r="38" fill="#fff" stroke="#2a2622" strokeWidth="1.5" />
          <circle cx="132" cy="48" r="13" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.3" />
          <path d="M 106 84 C 109 68 155 68 158 84" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.3" />
          <circle cx="127" cy="46" r="1.7" fill="#2a2622" />
          <circle cx="137" cy="46" r="1.7" fill="#2a2622" />
          <path d="M 128 52 Q 132 56 136 52" stroke="#2a2622" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* Subtle 4-piece slice guides in Step 1 & Step 2 */}
      {(step === 1 || step === 2) && (
        <g opacity="0.55">
          <line x1="66" y1="8" x2="66" y2="110" stroke="#1e3568" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="132" y1="8" x2="132" y2="110" stroke="#1e3568" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="198" y1="8" x2="198" y2="110" stroke="#1e3568" strokeWidth="1.2" strokeDasharray="3 3" />
        </g>
      )}

      {/* Top-left file badge */}
      <g transform="translate(8, 8)">
        <rect x="0" y="0" width="128" height="20" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
        <text x="10" y="13" fontSize="8.8" fontWeight="800" fill="#2a2622" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
          {fileName}
        </text>
      </g>

      {/* Top-right size + meta pill */}
      <g transform="translate(182, 8)">
        <rect
          x="0"
          y="0"
          width="74"
          height="20"
          rx="10"
          fill={step === 0 ? "#fce0dc" : isUploaded ? "#e2f2d7" : "#fff3d6"}
          stroke={step === 0 ? "#a8402f" : isUploaded ? "#244019" : "#2a2622"}
          strokeWidth="1.2"
        />
        <text
          x="37"
          y="13"
          textAnchor="middle"
          fontSize="8.6"
          fontWeight="800"
          fill={step === 0 ? "#7c271b" : isUploaded ? "#244019" : "#6b4910"}
        >
          {size}
        </text>
      </g>

      {/* Bottom status ribbon inside camera roll preview */}
      <g transform="translate(8, 92)">
        <rect
          x="0"
          y="0"
          width="248"
          height="19"
          rx="9.5"
          fill={
            step === 0
              ? "#fce0dc"
              : isPaused
                ? "#fce0dc"
                : isUploaded
                  ? "#e2f2d7"
                  : "#fff"
          }
          stroke={
            step === 0 || isPaused
              ? "#a8402f"
              : isUploaded
                ? "#244019"
                : "#2a2622"
          }
          strokeWidth="1.15"
        />
        <text
          x="124"
          y="12.5"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="800"
          fill={
            step === 0 || isPaused
              ? "#7c271b"
              : isUploaded
                ? "#244019"
                : "#1e3568"
          }
        >
          {step === 0
            ? "⚠ Email limit: 25 MB max — attachment bounced!"
            : step === 1
              ? `${meta} · Ready to split into 4 small pieces`
              : isPaused
                ? wifiDrop
                  ? "⚠ Wi-Fi dropped! Pieces 1/4 & 2/4 are already saved"
                  : "⏸ Paused at 50% — tap Resume to continue from 3/4"
                : isUploaded
                  ? "✓ All 4/4 pieces safely stored in Cloud Vault"
                  : "↑ Sending numbered pieces 1/4 → 4/4 smoothly…"}
        </text>
      </g>
    </svg>
  );
}

export function UploadIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [fileIdx, setFileIdx] = useState(0);
  const [wifiDrop, setWifiDrop] = useState(false);
  const [override, setOverride] = useState<{
    at: number;
    paused?: boolean;
    savedCount?: number;
    done?: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [previewed, setPreviewed] = useState(false);

  const activeFile = INTRO_FILES[fileIdx] ?? INTRO_FILES[0];
  const cur = override && override.at === step ? override : null;

  const isUploaded = step >= 3 || (step === 2 && cur?.done === true);
  const isPaused = step === 2 && !isUploaded && (cur?.paused ?? wifiDrop);
  const savedCount = isUploaded ? 4 : step === 2 ? (cur?.savedCount ?? (isPaused ? 2 : 3)) : 0;
  const progressPct = isUploaded ? 100 : step === 2 ? savedCount * 25 : 0;
  const focusVault = isUploaded;

  const pickFile = (i: number) => {
    setFileIdx(i);
    setOverride(null);
    setCopied(false);
    setPreviewed(false);
    if (step === 0) onPick?.(1);
  };

  const handleToggleWifi = () => {
    const nextDrop = !wifiDrop;
    setWifiDrop(nextDrop);
    if (step < 2) {
      onPick?.(2);
      setOverride(null);
      return;
    }
    if (step === 2) {
      setOverride({
        at: step,
        paused: nextDrop,
        savedCount: nextDrop ? Math.max(2, Math.min(savedCount, 2)) : 3,
        done: false,
      });
    }
  };

  const handleTogglePauseResume = () => {
    if (step < 2) {
      setOverride(null);
      onPick?.(2);
      return;
    }
    if (isUploaded) {
      setWifiDrop(false);
      setOverride(null);
      setCopied(false);
      setPreviewed(false);
      onPick?.(1);
      return;
    }
    if (isPaused) {
      setWifiDrop(false);
      setOverride({ at: step, paused: false, savedCount: 3, done: false });
    } else {
      setOverride({ at: step, paused: true, savedCount: 2, done: false });
    }
  };

  const handleChunkClick = (idx: number) => {
    if (step < 2) {
      onPick?.(2);
      return;
    }
    if (step === 2) {
      if (idx === 3) {
        setWifiDrop(false);
        setOverride({ at: step, paused: false, savedCount: 4, done: true });
        onPick?.(3);
      } else if (isPaused && idx >= savedCount) {
        setWifiDrop(false);
        setOverride({ at: step, paused: false, savedCount: Math.max(2, idx + 1), done: false });
      } else {
        setOverride({ at: step, paused: !isPaused, savedCount: Math.max(2, idx + 1), done: false });
      }
    }
  };

  const handleCopyShare = () => {
    try {
      navigator.clipboard?.writeText?.(`https://${activeFile.shareUrl}`);
    } catch {
      /* ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how <b>Dropbox / Google Drive</b> works from your phone — pick <b>trip-4k.mp4 (2 GB)</b> from your Camera Roll, toggle <b>Wi-Fi Drop</b> or tap <b>Pause / Resume</b> on the chunks without restarting from 0%, and copy the share link from the Cloud Vault!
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

        <div className={s.uploadDemoGrid}>
          {/* LEFT: CAMERA ROLL / PHONE UPLOADER */}
          <div
            className={s.mobileDevice}
            data-focus={!focusVault}
            data-point-now={!focusVault ? "" : undefined}
            data-point-under={!focusVault ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step === 3 ? 2 : step)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Camera Roll</span>
                <span
                  className={s.rolePill}
                  data-tone={
                    step === 0 || isPaused
                      ? "bad"
                      : isUploaded
                        ? "online"
                        : step === 2
                          ? "ping"
                          : undefined
                  }
                >
                  {step === 0
                    ? "25 MB cap"
                    : isPaused
                      ? wifiDrop
                        ? "Wi-Fi Off"
                        : "Paused 50%"
                      : isUploaded
                        ? "Uploaded ✓"
                        : step === 2
                          ? `Sending · ${progressPct}%`
                          : "Ready"}
                </span>
              </div>

              <MediaThumbCanvas
                kind={activeFile.thumbKind}
                fileName={activeFile.fileName}
                size={activeFile.size}
                meta={activeFile.meta}
                step={step}
                isPaused={isPaused}
                isUploaded={isUploaded}
                wifiDrop={wifiDrop}
              />

              <div className={s.bottomSheet}>
                {/* Camera Roll file picker chips */}
                <div className={s.fileChips} role="group" aria-label="Pick a file from Camera Roll">
                  {INTRO_FILES.map((it, i) => (
                    <button
                      key={it.fileName}
                      type="button"
                      className={s.fileChip}
                      aria-pressed={fileIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickFile(i);
                      }}
                    >
                      {it.chip}
                    </button>
                  ))}
                </div>

                {/* Step 0: Email bounce card */}
                {step === 0 && (
                  <div className={s.phoneCallout} data-tone="bad" role="status">
                    <b>⚠ Email bounced: over 25 MB limit</b>
                    <span>
                      Attaching <b>{activeFile.fileName}</b> ({activeFile.size}) fails or freezes. Send it through a Cloud Uploader instead!
                    </span>
                  </div>
                )}

                {/* Step 1: Ready to slice card */}
                {step === 1 && (
                  <div className={s.phoneCallout} data-tone="info">
                    <b>{activeFile.fileName} · {activeFile.size}</b>
                    <span>
                      Selected from Camera Roll. Ready to slice into <b>4 tiny numbered pieces</b> so even shaky mobile Wi-Fi won&apos;t ruin it.
                    </span>
                  </div>
                )}

                {/* Step 2 & 3: Interactive clickable 1/4..4/4 chunk pills */}
                {step >= 2 && (
                  <div className={s.chunkControlCard} data-state={isUploaded ? "done" : isPaused ? "paused" : "active"}>
                    <div className={s.chunkControlHead}>
                      <span>{isUploaded ? "All 4 pieces delivered" : isPaused ? "Saved 2/4 — tap 3/4 to resume" : "Tap any chunk to pause / finish"}</span>
                      <b>{progressPct}%</b>
                    </div>
                    <div className={s.chunkPillRow} role="group" aria-label="Interactive upload chunks">
                      {CHUNK_IDS.map((cid, ci) => {
                        const cState = isUploaded
                          ? "done"
                          : ci < savedCount
                            ? isPaused && ci === savedCount
                              ? "paused"
                              : "done"
                            : isPaused && ci === savedCount
                              ? "paused"
                              : !isPaused && ci === savedCount
                                ? "active"
                                : "todo";
                        return (
                          <button
                            key={cid}
                            type="button"
                            className={s.chunkPillBtn}
                            data-state={cState}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleChunkClick(ci);
                            }}
                          >
                            <span>{cid}</span>
                            <small>
                              {cState === "done"
                                ? "✓"
                                : cState === "paused"
                                  ? "⏸"
                                  : cState === "active"
                                    ? "↑"
                                    : "·"}
                            </small>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Controls: Primary action + Wi-Fi Drop toggle */}
                <div className={s.phoneControlsRow}>
                  <button
                    type="button"
                    className={s.phonePrimaryBtn}
                    data-tone={isUploaded ? "ok" : isPaused ? "warn" : step === 1 ? "warn" : "dark"}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (step === 0) {
                        onPick?.(1);
                      } else if (step === 1) {
                        onPick?.(2);
                      } else {
                        handleTogglePauseResume();
                      }
                    }}
                  >
                    {step === 0
                      ? "Open Cloud Uploader →"
                      : step === 1
                        ? "Upload in Pieces →"
                        : isUploaded
                          ? "Upload Another ↺"
                          : isPaused
                            ? "Resume 3/4 →"
                            : "Pause ⏸"}
                  </button>

                  <button
                    type="button"
                    className={s.wifiBtn}
                    aria-pressed={wifiDrop}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleWifi();
                    }}
                  >
                    {wifiDrop ? "Wi-Fi Drop: ON" : "Wi-Fi Drop"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE: ANIMATED CHUNK UPLOAD BRIDGE */}
          <div className={s.chunkBridge} aria-hidden="true">
            <span
              className={s.bridgeBadge}
              data-tone={
                step === 0
                  ? "bad"
                  : isPaused
                    ? "bad"
                    : isUploaded
                      ? "ok"
                      : step === 2
                        ? "info"
                        : "warn"
              }
            >
              {step === 0
                ? "Blocked"
                : step === 1
                  ? "4 Pieces"
                  : isPaused
                    ? "Paused"
                    : isUploaded
                      ? "4/4 ✓"
                      : "Streaming"}
            </span>

            <svg className={s.bridgeSvg} viewBox="0 0 82 146">
              {/* Guide rails */}
              <path
                d="M 6 73 L 76 73"
                stroke={
                  step === 0 || isPaused
                    ? "#c96f62"
                    : isUploaded
                      ? "#244019"
                      : "#1e3568"
                }
                strokeWidth="2.2"
                strokeDasharray={isUploaded ? undefined : "4 3"}
                fill="none"
              />

              {/* Step 0: Giant 2 GB block bouncing off red 25 MB gate */}
              {step === 0 && (
                <g>
                  <line x1="48" y1="36" x2="48" y2="110" stroke="#a8402f" strokeWidth="2.6" strokeLinecap="round" />
                  <rect x="28" y="20" width="40" height="15" rx="7.5" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="48" y="30" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#7c271b">25 MB</text>
                  <g>
                    <rect x="6" y="59" width="32" height="28" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                    <text x="22" y="76" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#7c271b">2 GB</text>
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      values="0 0; 6 0; 0 0"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                  </g>
                </g>
              )}

              {/* Step 1: Preview of 4 tidy pieces lined up */}
              {step === 1 && (
                <g>
                  {CHUNK_IDS.map((cid, idx) => (
                    <g key={cid} transform={`translate(${12 + (idx % 2) * 32}, ${42 + Math.floor(idx / 2) * 34})`}>
                      <rect x="0" y="0" width="26" height="22" rx="6" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.3" />
                      <text x="13" y="14" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6b4910">{cid}</text>
                    </g>
                  ))}
                </g>
              )}

              {/* Step 2 Active: Tiny numbered pieces 1/4, 2/4, 3/4, 4/4 traveling smoothly! */}
              {step === 2 && !isPaused && !isUploaded && (
                <g>
                  {CHUNK_IDS.map((cid, idx) => (
                    <g key={cid}>
                      <rect x="-13" y="-10" width="26" height="20" rx="5.5" fill={idx < 2 ? "#e2f2d7" : "#dfebf9"} stroke="#2a2622" strokeWidth="1.3" />
                      <text x="0" y="3" textAnchor="middle" fontSize="7.8" fontWeight="800" fill={idx < 2 ? "#244019" : "#1e3568"}>
                        {cid}
                      </text>
                      <animateMotion
                        dur="2.8s"
                        begin={`${-idx * 0.7}s`}
                        repeatCount="indefinite"
                        path={`M 8 ${44 + idx * 19} L 74 ${44 + idx * 19}`}
                      />
                    </g>
                  ))}
                </g>
              )}

              {/* Step 2 Paused: 1/4 & 2/4 safely crossed, 3/4 held mid-flight (no 0% reset!) */}
              {step === 2 && isPaused && (
                <g>
                  <g transform="translate(50, 32)">
                    <rect x="0" y="0" width="26" height="18" rx="5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                    <text x="13" y="12" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#244019">1/4✓</text>
                  </g>
                  <g transform="translate(50, 54)">
                    <rect x="0" y="0" width="26" height="18" rx="5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                    <text x="13" y="12" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#244019">2/4✓</text>
                  </g>
                  <g transform="translate(26, 80)">
                    <rect x="0" y="0" width="30" height="20" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                    <text x="15" y="13" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#7c271b">3/4 ⏸</text>
                  </g>
                  <g transform="translate(6, 106)">
                    <rect x="0" y="0" width="26" height="18" rx="5" fill="#fff" stroke="#cfc4b4" strokeWidth="1.2" />
                    <text x="13" y="12" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#6f665c">4/4</text>
                  </g>
                </g>
              )}

              {/* Step 3: All 4 pieces arrived + clean link pulse */}
              {isUploaded && (
                <g>
                  <circle cx="41" cy="73" r="18" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="41" y="76" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">✓</text>
                  <circle r="3.5" fill="#244019">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 8 73 L 74 73" />
                  </circle>
                </g>
              )}
            </svg>

            <span className={s.bridgeFoot}>
              {step === 0
                ? "Too big"
                : step === 1
                  ? "No freeze"
                  : isPaused
                    ? "No 0% reset"
                    : isUploaded
                      ? "Link live"
                      : "Auto-retry"}
            </span>
          </div>

          {/* RIGHT: CLOUD VAULT & SHAREABLE LINK CARD */}
          <div
            className={s.vaultDevice}
            data-focus={focusVault}
            data-point-now={focusVault ? "" : undefined}
            data-point-under={focusVault ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.vaultTopBar}>
              <div className={s.vaultTitle}>
                <img src="/icons/uploads/cloud-chunk.jpg" alt="Cloud Vault icon" />
                <span>Cloud Vault</span>
              </div>
              <span
                className={s.rolePill}
                data-tone={isUploaded ? "online" : isPaused ? "bad" : step === 2 ? "ping" : undefined}
              >
                {isUploaded
                  ? "Ready to share ✓"
                  : isPaused
                    ? "2/4 Safe"
                    : step === 2
                      ? `${savedCount}/4 Stored`
                      : "Waiting"}
              </span>
            </div>

            <div className={s.vaultBody}>
              {/* Vault Chunk Locker Grid (1/4, 2/4, 3/4, 4/4) */}
              <div className={s.vaultLocker} data-state={isUploaded ? "done" : isPaused ? "paused" : step === 0 ? "bad" : "idle"}>
                <div className={s.vaultLockerHead}>
                  <b>{activeFile.fileName}</b>
                  <span>{isUploaded ? `${activeFile.size} · Merged ✓` : `${savedCount}/4 pieces in vault`}</span>
                </div>

                <div className={s.vaultSlots}>
                  {CHUNK_IDS.map((cid, ci) => {
                    const arrived = isUploaded || (step === 2 && ci < savedCount);
                    const waitingHere = step === 2 && isPaused && ci === savedCount;
                    return (
                      <div
                        key={cid}
                        className={s.vaultSlot}
                        data-state={arrived ? "saved" : waitingHere ? "paused" : "empty"}
                      >
                        <b>{cid}</b>
                        <span>{arrived ? "Safe ✓" : waitingHere ? "Waiting" : "Empty"}</span>
                      </div>
                    );
                  })}
                </div>

                <div className={s.vaultNote}>
                  {step === 0
                    ? "Nothing arrived — email rejected the giant attachment."
                    : step === 1
                      ? "4 numbered slots ready to catch pieces in any order."
                      : isPaused
                        ? "Pieces 1/4 & 2/4 are locked safe! Resume fills 3/4 & 4/4."
                        : isUploaded
                          ? "All 4 pieces stitched back together & scanned for safety ✓"
                          : "Catching numbered pieces & verifying each one automatically…"}
                </div>
              </div>

              {/* Shareable Link Card (Ready to share ✓) */}
              <div className={s.shareCard} data-ready={isUploaded}>
                <div className={s.shareCardHead}>
                  <span>Shareable Link Card</span>
                  <span className={s.shareStatusPill} data-ready={isUploaded}>
                    {isUploaded ? "Ready to share ✓" : "Unlocks at 4/4"}
                  </span>
                </div>

                {isUploaded ? (
                  <>
                    <div className={s.shareLinkRow}>
                      <span className={s.shareUrlText}>{activeFile.shareUrl}</span>
                      <button
                        type="button"
                        className={s.shareActionBtn}
                        data-copied={copied}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyShare();
                        }}
                      >
                        {copied ? "Copied ✓" : "Copy Link"}
                      </button>
                    </div>

                    <div className={s.friendPreviewRow}>
                      <div className={s.friendPreviewMeta}>
                        <b>Friend opens in 1 tap</b>
                        <span>{previewed ? "▶ Playing crisp preview — zero inbox clutter!" : activeFile.friendNote}</span>
                      </div>
                      <button
                        type="button"
                        className={s.previewChipBtn}
                        data-opened={previewed}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewed((p) => !p);
                        }}
                      >
                        {previewed ? "Opened ✓" : "Preview"}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className={s.shareWaitingNote}>
                    {step === 0
                      ? "Upload through the Cloud Vault to get a tiny link anyone can open."
                      : isPaused
                        ? "Tap Resume 3/4 → on the phone to finish and unlock the share link."
                        : "As soon as piece 4/4 lands, a clean share link appears right here!"}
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
              <span className={s.introBenefitPill}>Any file size</span>
              <span className={s.introBenefitPill}>Resumes on drop</span>
              <span className={s.introBenefitPill}>Safe virus scan</span>
              <span className={s.introBenefitPill}>Easy share link</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Google Drive</span>
              <span className={s.introAppPill}>Dropbox</span>
              <span className={s.introAppPill}>iCloud</span>
              <span className={s.introAppPill}>WeTransfer</span>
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
 * 1. STEP 2 — TWO CORE PLANES: CONTROL PLANE vs DATA PLANE (moments: 2)
 * ========================================================================== */

const UPLOAD_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Control Plane (Ticket)",
    icon: "/icons/uploads/presigned-key.jpg",
    badge: "POST /uploads/init",
    meta: "Tiny ~2 KB JSON (JavaScript Object Notation) handshake: check auth, enforce quota, and sign a 15-minute upload pass",
    heading: "Control Plane (Ticket) — At a glance",
    tag: "~2 KB JSON · Fast & Light",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like checking in at an airport desk: the agent verifies your ID and hands you a boarding pass — they never carry your 30 kg suitcase onto the plane.",
      },
      {
        label: "What happens",
        text: "Client sends HTTP (Hypertext Transfer Protocol) POST /uploads/init with filename, size, and MIME (Multipurpose Internet Mail Extensions) type; App Server logs PENDING in the Metadata DB and returns a signed Presigned URL.",
      },
      {
        label: "Traffic & budget",
        text: "Each request is only ~2 KB (Kilobytes) and finishes in ~15 ms (milliseconds), so a tiny fleet of App Servers handles tens of thousands of upload handshakes per second.",
      },
      {
        label: "Core guarantee",
        text: "Least-privilege security: the Presigned URL (Uniform Resource Locator) locks down one exact bucket key, max file size, and a short 15-minute TTL (Time To Live).",
      },
    ],
    pro: "App Servers stay lightweight, stateless, and cheap — never wasting RAM (Random Access Memory) or worker threads on slow mobile byte streams.",
    con: "If a user requests a ticket and closes their browser tab, an orphan PENDING database row remains until your cleanup sweep expires it.",
  },
  {
    id: "server" as const,
    title: "2 · Data Plane (Bytes)",
    icon: "/icons/uploads/cloud-chunk.jpg",
    badge: "PUT Direct → S3",
    meta: "Stream 5 MB to 10 GB file chunks straight from the user's device into Object Storage, bypassing App Servers completely",
    heading: "Data Plane (Bytes) — At a glance",
    tag: "Direct to Object Storage · Tbps Scale",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Driving your moving truck straight to the warehouse loading dock using your signed gate pass, instead of carrying boxes through the front office lobby.",
      },
      {
        label: "What happens",
        text: "Browser or mobile app sends HTTP (Hypertext Transfer Protocol) PUT requests directly to Amazon S3 (Simple Storage Service) or GCS (Google Cloud Storage) in parallel 5 MB (Megabyte) chunks.",
      },
      {
        label: "Bandwidth & scale",
        text: "Cloud Object Storage absorbs terabits per second across edge endpoints, supports automatic retries per chunk, and replicates bytes across 3 availability zones for 99.999999999% durability.",
      },
      {
        label: "Completion handoff",
        text: "Once all chunks land, Object Storage verifies ETags (Entity Tags) and fires an asynchronous ObjectCreated event to trigger virus scanning and thumbnail generation.",
      },
    ],
    pro: "Eliminates double network hops and App Server memory exhaustion — uploading a 10 GB (Gigabyte) video costs zero App Server bandwidth.",
    con: "Raw user bytes land in cloud storage before your code inspects them, so you must upload into a private Quarantine bucket first until scanned.",
  },
] as const;

export function UploadPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), UPLOAD_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = UPLOAD_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a File Upload Service into two clean planes: a lightweight Control Plane that issues short-lived Presigned URL (Uniform Resource Locator) tickets, and a massive Data Plane that streams raw bytes straight to Object Storage.
        </span>
      </div>

      <div className={s.grid2}>
        {UPLOAD_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Control Plane flow: Client calls POST /uploads/init, App Server verifies auth and quota, saves PENDING row in Metadata DB, and returns a 15-minute Presigned URL ticket">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 208 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 544 59 L 580 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 208 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 358 59 L 414 59" />
              </circle>

              {/* Client */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">POST /uploads/init</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">name · size · MIME</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">~2 KB JSON only</text>

              {/* App Server */}
              <rect x="208" y="18" width="150" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="283" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">App Server</text>
              <text x="283" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Auth + Quota + Sign</text>
              <text x="283" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Zero file bytes ✓</text>

              {/* Metadata DB */}
              <rect x="414" y="22" width="130" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="479" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Metadata DB</text>
              <text x="479" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">status = PENDING</text>
              <text x="479" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">upload_id saved</text>

              {/* Ticket Pill */}
              <rect x="580" y="24" width="88" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="624" y="49" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">200 Ticket</text>
              <text x="624" y="66" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Presigned URL</text>
              <text x="624" y="81" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#4f473f">15-min TTL</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Data Plane flow: Client uploads 5 MB parallel chunks directly to Object Storage S3 bypassing App Servers, then triggers async virus scan and thumbnails">
              {/* Wires painted BEFORE nodes */}
              <path d="M 154 44 L 222 44" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 154 74 L 222 74" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 416 59 L 474 59" stroke="#7b2541" strokeWidth="2.2" fill="none" />
              {/* Fast parallel chunk dots */}
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.95s" repeatCount="indefinite" begin="-0.1s" path="M 154 44 L 222 44" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.95s" repeatCount="indefinite" begin="-0.55s" path="M 154 74 L 222 74" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 416 59 L 474 59" />
              </circle>

              {/* Client Device */}
              <rect x="14" y="20" width="140" height="78" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="84" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Client Device</text>
              <text x="84" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Parallel 5 MB chunks</text>
              <text x="84" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Skips App Server ✓</text>

              {/* Object Storage */}
              <rect x="222" y="16" width="194" height="86" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="319" y="41" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Object Storage (S3)</text>
              <text x="319" y="59" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Quarantine Bucket · 11 9s</text>
              <text x="319" y="78" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Verifies signature + ETag</text>

              {/* Async Event Trigger */}
              <rect x="474" y="20" width="192" height="78" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="570" y="45" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7b2541">ObjectCreated Event</text>
              <text x="570" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Queue → Virus Scan + Thumb</text>
              <text x="570" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">Flips status → READY ✓</text>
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
 * 2. STEP 2 — SIZING, PRESIGNED PASS, CHUNKS & WORKERS (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start a File Upload Service interview with scope: support tiny avatars (50 KB) up to huge 10 GB (Gigabyte) videos, resume cleanly after mobile network drops, block malware before anyone downloads, and serve files globally via a CDN (Content Delivery Network).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why Skip App",
    state: "Avoid Proxy Melt",
    tone: "bad" as const,
    note: "Why never stream file bytes through your App Servers? Just 200 concurrent users uploading at 5 MB/s (Megabytes per second) equals 1 GB/s (Gigabyte per second) — pinning threads, exhausting RAM (Random Access Memory), and doubling network egress costs! Let Object Storage take the bytes directly.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Presigned URL",
    state: "15-Min VIP Pass",
    tone: "warn" as const,
    note: "A Presigned URL (Uniform Resource Locator) is a temporary cryptographic VIP pass signed by your App Server using HMAC-SHA256 (Hash-based Message Authentication Code). It grants PUT access to one exact bucket key, enforces max byte size and MIME type, and expires automatically after 15 minutes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Multipart Chunks",
    state: "Parallel 5 MB Parts",
    tone: "ok" as const,
    note: "For files over 5 MB (Megabytes), split the file on the client into fixed 5 MB–100 MB chunks and upload 4–6 parts in parallel! Each part returns an ETag (Entity Tag) hash. At the end, one CompleteMultipartUpload call stitches all parts server-side in milliseconds.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Resume & Checksum",
    state: "Zero Lost Progress",
    tone: "db" as const,
    note: "If Wi-Fi drops at 60%, the client never starts from 0%. It queries already-uploaded parts (ListParts / Metadata DB), skips Parts 1–3, and retries only Part 4! Every chunk carries a Content-MD5 or SHA-256 (Secure Hash Algorithm 256-bit) checksum to catch silent bit corruption.",
    anchor: { x: 340, y: 254 },
  },
  {
    pill: "6 · Async Workers",
    state: "Scan & Transcode",
    tone: "cache" as const,
    note: "Never make the user wait for antivirus scanning or video transcoding! When Object Storage emits ObjectCreated, a Message Queue (SQS / Kafka) fans out to background workers that scan malware, strip EXIF metadata, generate thumbnails, and flip DB status from SCANNING to READY.",
    anchor: { x: 340, y: 254 },
  },
];

export function UploadSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "bad" : idx === 2 ? "warn" : idx === 3 ? "server" : idx === 4 ? "db" : "cache";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Master the 6 core mechanics of scalable uploads: scope &amp; SLOs (Service Level Objectives), bypassing App Servers, 15-minute Presigned URLs, parallel 5 MB Multipart chunks, resumable SHA-256 checksums, and asynchronous scan/transcode workers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Upload Mechanics: Bandwidth, Presigned Pass &amp; Chunks</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Interactive file upload sizing and mechanics diagram covering scope, bandwidth bypass, presigned URLs, multipart chunks, resume checksums, and async workers">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Small & Huge Files", d: "50 KB avatars up to 10 GB+ raw videos" },
                    { t: "2. Resumable Uploads", d: "Pause & resume after mobile Wi-Fi drops" },
                    { t: "3. Security & Scanning", d: "Auth, quota, magic bytes & antivirus scan" },
                    { t: "4. Fast Global Delivery", d: "Thumbnails & CDN (Content Delivery Network)" },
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
                    { t: "11 Nines Durability", d: "99.999999999% via S3 multi-AZ replication" },
                    { t: "Zero App Bottleneck", d: "File bytes never touch App Server RAM" },
                    { t: "Data Integrity", d: "SHA-256 / MD5 checksums on every chunk" },
                    { t: "Cost Control", d: "Auto-abort orphan chunks + tiered storage" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: WHY SKIP APP SERVER */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#a8402f">Why Never Proxy Bytes Through Your App Servers?</text>

                  {/* Naive Proxy bar */}
                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#a8402f">App Proxy (Bad ✕)</text>
                  <rect x="196" y="66" width="434" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="413" y="84" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">
                    200 users × 5 MB/s = 1 GB/s → RAM &amp; Threads Saturated!
                  </text>

                  {/* Direct S3 bar */}
                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#244019">Direct Ticket (✓)</text>
                  <rect x="196" y="118" width="434" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="196" y="118" width="38" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="246" y="136" fontSize="10.2" fontWeight="800" fill="#244019">
                    App handles only 2 KB JSON tickets · Object Storage absorbs Tbps!
                  </text>

                  {/* Animated packet on direct lane */}
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 206 132 L 620 132" />
                  </circle>

                  {/* Takeaway cards */}
                  <rect x="40" y="170" width="290" height="62" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="54" y="192" fontSize="10.6" fontWeight="800" fill="#7c271b">Double Network Hop Penalty</text>
                  <text x="54" y="210" fontSize="9.2" fontWeight="700" fill="#4f473f">Client → App → S3 pays 2× bandwidth &amp; stalls</text>
                  <text x="54" y="223" fontSize="9.2" fontWeight="700" fill="#7c271b">slow mobile uploads hold sockets open for mins</text>

                  <rect x="348" y="170" width="292" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="362" y="192" fontSize="10.6" fontWeight="800" fill="#244019">Control / Data Plane Split</text>
                  <text x="362" y="210" fontSize="9.2" fontWeight="700" fill="#4f473f">App signs a 15-min URL in ~15 ms, then exits</text>
                  <text x="362" y="223" fontSize="9.2" fontWeight="700" fill="#244019">Browser streams bytes directly to nearest edge ✓</text>
                </>
              )}

              {/* STEP 3: PRESIGNED URL ANATOMY */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Anatomy of a 15-Minute Presigned URL (Uniform Resource Locator)</text>

                  {/* URL bar */}
                  <rect x="38" y="58" width="604" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="340" y="80" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    https://quarantine.s3.amazonaws.com/u_42/vid.mp4?Expires=900&amp;MaxBytes=5GB&amp;Sig=9a7f...
                  </text>

                  {/* 4 locked fields */}
                  {[
                    { title: "1 · Exact Object Key", body: "/u_42/vid.mp4 only", sub: "Cannot overwrite other users", fill: "#dfebf9", stroke: "#1e3568" },
                    { title: "2 · Short Expiry TTL", body: "Expires in 15 mins", sub: "Stolen link dies fast", fill: "#e2f2d7", stroke: "#244019" },
                    { title: "3 · Size & MIME Cap", body: "Content-Length & Type", sub: "Blocks 50 GB abuse", fill: "#f2eaf9", stroke: "#4f3285" },
                    { title: "4 · HMAC-SHA256 Sig", body: "Signed by App Secret", sub: "Tampering invalidates pass", fill: "#fde9ef", stroke: "#7b2541" },
                  ].map((box, bi) => {
                    const bx = 38 + bi * 154;
                    return (
                      <g key={box.title}>
                        <rect x={bx} y="112" width="142" height="118" rx="12" fill={box.fill} stroke={box.stroke} strokeWidth="1.6" />
                        <text x={bx + 71} y="136" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={box.stroke}>{box.title}</text>
                        <rect x={bx + 10} y="148" width="122" height="30" rx="8" fill="#fff" stroke={box.stroke} strokeWidth="1.1" />
                        <text x={bx + 71} y="167" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">{box.body}</text>
                        <text x={bx + 71} y="200" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">{box.sub}</text>
                      </g>
                    );
                  })}
                </>
              )}

              {/* STEP 4: MULTIPART CHUNKS TAPE */}
              {idx === 3 && (
                <>
                  {/* Wire painted BEFORE boxes */}
                  <path d="M 146 116 L 540 116" stroke="#244019" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.0s" repeatCount="indefinite" path="M 146 116 L 540 116" />
                  </circle>

                  {/* Top banner */}
                  <rect x="20" y="16" width="640" height="30" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.3" />
                  <text x="340" y="35" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
                    Multipart Upload (&gt; 5 MB): Split File → Upload 4–6 Chunks in Parallel → Complete with ETags
                  </text>

                  {/* Source file */}
                  <rect x="20" y="62" width="126" height="106" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="83" y="92" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">10 GB Video</text>
                  <text x="83" y="112" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Slice into</text>
                  <rect x="34" y="124" width="98" height="26" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="83" y="141" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">2,000 × 5 MB</text>

                  {/* Parallel chunk cards */}
                  {[
                    { p: "Part 1", sz: "5 MB", etag: "ETag: a1c4", fill: "#e2f2d7", stroke: "#244019" },
                    { p: "Part 2", sz: "5 MB", etag: "ETag: 9f02", fill: "#fff3d6", stroke: "#b7852b" },
                    { p: "Part 3", sz: "5 MB", etag: "ETag: 7b8e", fill: "#f2eaf9", stroke: "#4f3285" },
                  ].map((ch, ci) => {
                    const cx = 170 + ci * 116;
                    return (
                      <g key={ch.p}>
                        <rect x={cx} y="66" width="104" height="98" rx="12" fill={ch.fill} stroke={ch.stroke} strokeWidth="1.7" />
                        <text x={cx + 52} y="90" textAnchor="middle" fontSize="10.8" fontWeight="800" fill={ch.stroke}>{ch.p}</text>
                        <text x={cx + 52} y="108" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">{ch.sz} PUT</text>
                        <rect x={cx + 12} y="122" width="80" height="24" rx="8" fill="#fff" stroke={ch.stroke} strokeWidth="1.2" />
                        <text x={cx + 52} y="138" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={ch.stroke}>{ch.etag}</text>
                      </g>
                    );
                  })}

                  {/* Final Assembly */}
                  <rect x="526" y="62" width="134" height="106" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="593" y="90" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Complete Call</text>
                  <text x="593" y="108" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Send ETag list</text>
                  <rect x="540" y="122" width="106" height="28" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="593" y="140" textAnchor="middle" fontSize="9.4" fontWeight="900" fill="#244019">S3 Stitches ✓</text>

                  {/* Bottom benefit bar */}
                  <rect x="20" y="186" width="640" height="62" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="211" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">
                    Why 5 MB–100 MB Chunks? 4× Faster Throughput + Instant Retry of Only 1 Failed Part!
                  </text>
                  <text x="340" y="230" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Amazon S3 supports up to 10,000 parts per object (up to 5 TB total) · No server-side re-copy needed
                  </text>
                </>
              )}

              {/* STEP 5: RESUME & CHECKSUM */}
              {idx === 4 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 164 114 L 222 114" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
                  <path d="M 454 114 L 512 114" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 454 114 L 512 114" />
                  </circle>

                  {/* Wi-Fi Drop Card */}
                  <rect x="20" y="34" width="144" height="156" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="92" y="64" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#a8402f">Wi-Fi Drops!</text>
                  <text x="92" y="84" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">60% uploaded</text>
                  <rect x="34" y="98" width="116" height="24" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="92" y="114" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Parts 1–3 Saved ✓</text>
                  <rect x="34" y="130" width="116" height="24" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="92" y="146" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Part 4 Failed ✕</text>

                  {/* Resume & Checksum Box */}
                  <rect x="222" y="26" width="232" height="172" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="338" y="54" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Resume + Integrity Check</text>
                  <rect x="240" y="68" width="196" height="36" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="338" y="84" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">1. Call GET /uploads/:id/parts</text>
                  <text x="338" y="98" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Skip Parts 1–3 · Upload Part 4 only</text>

                  <rect x="240" y="114" width="196" height="36" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="338" y="130" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">2. Verify SHA-256 / MD5</text>
                  <text x="338" y="144" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Reject corrupted bytes immediately</text>

                  <text x="338" y="176" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Idempotent retries → zero duplicates ✓</text>

                  {/* Final Verified File */}
                  <rect x="512" y="34" width="148" height="156" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="586" y="64" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">100% Intact ✓</text>
                  <rect x="526" y="84" width="120" height="32" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="586" y="104" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">SHA-256 Match</text>
                  <text x="586" y="140" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Zero wasted mobile</text>
                  <text x="586" y="155" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">data or restarts!</text>

                  {/* Bottom strip */}
                  <rect x="96" y="210" width="488" height="38" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="233" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    Bonus: Client computes SHA-256 before upload to deduplicate identical files instantly!
                  </text>
                </>
              )}

              {/* STEP 6: ASYNC WORKERS */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 152 126 L 204 126" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 332 104 L 386 64" stroke="#7b2541" strokeWidth="2.2" fill="none" />
                  <path d="M 332 148 L 386 188" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 526 64 L 560 112" stroke="#244019" strokeWidth="2" fill="none" />
                  <path d="M 526 188 L 560 140" stroke="#244019" strokeWidth="2" fill="none" />

                  <circle r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 152 126 L 204 126" />
                  </circle>
                  <circle r="4.1" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 332 104 L 386 64" />
                  </circle>
                  <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 332 148 L 386 188" />
                  </circle>

                  {/* S3 Event */}
                  <rect x="18" y="72" width="134" height="108" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="85" y="106" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">S3 Quarantine</text>
                  <text x="85" y="126" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">ObjectCreated</text>
                  <rect x="32" y="140" width="106" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="85" y="156" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Fires Event →</text>

                  {/* Message Queue */}
                  <rect x="204" y="72" width="128" height="108" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="268" y="106" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Message Queue</text>
                  <text x="268" y="126" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">SQS / Kafka</text>
                  <rect x="218" y="140" width="100" height="24" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="268" y="156" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Async Fan-Out</text>

                  {/* Worker 1: Antivirus */}
                  <rect x="386" y="24" width="140" height="82" rx="13" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="456" y="52" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7b2541">Malware Scan</text>
                  <text x="456" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Magic bytes + AV</text>
                  <text x="456" y="88" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">Promote if clean ✓</text>

                  {/* Worker 2: Media Pipeline */}
                  <rect x="386" y="146" width="140" height="82" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="456" y="174" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">Thumb &amp; Video</text>
                  <text x="456" y="192" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Resize · Strip EXIF</text>
                  <text x="456" y="210" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">HLS 480p / 1080p</text>

                  {/* Status Ready */}
                  <rect x="556" y="82" width="108" height="88" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="610" y="114" textAnchor="middle" fontSize="11.4" fontWeight="900" fill="#244019">READY ✓</text>
                  <text x="610" y="134" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">DB updated</text>
                  <text x="610" y="150" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Live on CDN</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Upload sizing and mechanics steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Control / S3</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Presigned Pass</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Parallel Chunks</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Async Workers</span>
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
    pill: "1 · Naive Proxy",
    state: "App Bottleneck ✕",
    tone: "bad" as const,
    status: "RAM Full ✕",
    statusTone: "bad" as const,
    note: "Naive MVP (Minimum Viable Product): Client sends the whole file through the App Server, which buffers and forwards it to Object Storage. At 200 concurrent uploads, App Server RAM (Random Access Memory), threads, and network sockets saturate and crash!",
    anchor: { x: 260, y: 18 },
  },
  {
    pill: "2 · Presigned Pass",
    state: "Bytes Skip App ✓",
    tone: "warn" as const,
    status: "Direct S3 ✓",
    statusTone: "warn" as const,
    note: "Fix the bottleneck: App Server authenticates the user, saves a PENDING row in Metadata DB, and returns a 15-minute Presigned URL (Uniform Resource Locator). The Client streams bytes directly to Object Storage — zero file traffic hits your App Servers!",
    anchor: { x: 480, y: 18 },
  },
  {
    pill: "3 · Multipart 5 MB",
    state: "Parallel Chunks",
    tone: "ok" as const,
    status: "4× Faster ✓",
    statusTone: "server" as const,
    note: "For files over 5 MB (Megabytes), Client slices the file into 5 MB–100 MB parts and uploads 4–6 chunks concurrently straight to Object Storage. Each part returns an ETag; a final Complete call stitches the object server-side.",
    anchor: { x: 480, y: 18 },
  },
  {
    pill: "4 · Resume Check",
    state: "Network Drop Safe",
    tone: "db" as const,
    status: "Resumable ✓",
    statusTone: "db" as const,
    note: "When mobile connectivity drops mid-upload, the Client asks the Metadata DB / Object Storage which part numbers already succeeded, skips them, retries only missing chunks, and validates SHA-256 (Secure Hash Algorithm 256-bit) checksums.",
    anchor: { x: 260, y: 254 },
  },
  {
    pill: "5 · Virus & Thumb",
    state: "Quarantine → Ready",
    tone: "cache" as const,
    status: "Scanned ✓",
    statusTone: "cache" as const,
    note: "Uploads land in a private Quarantine bucket first. Object Storage emits an ObjectCreated event to SQS / Kafka; background workers run antivirus + magic-byte checks and build thumbnails before promoting clean files to the Production bucket and marking DB status READY.",
    anchor: { x: 520, y: 18 },
  },
  {
    pill: "6 · CDN Serve",
    state: "~15 ms Global Edge",
    tone: "info" as const,
    status: "~15 ms CDN ✓",
    statusTone: "client" as const,
    note: "Downloads never hit your App Servers either! A CDN (Content Delivery Network) like CloudFront caches clean public assets at global edge POPs (Points of Presence) for ~15 ms downloads, while private files use short-lived Signed Cookies or Signed GET URLs.",
    anchor: { x: 520, y: 254 },
  },
];

export function UploadArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
  const isDirect = idx >= 1;
  const isMultipart = idx >= 2;
  const isResume = idx === 3;
  const hasWorkers = idx >= 4;
  const hasCdn = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the File Upload architecture step by step: Naive App Proxy → Presigned Direct Pass → Parallel 5 MB Multipart Chunks → Resumable Checksums → Quarantine Virus Scan &amp; Thumbnails → Global CDN (Content Delivery Network) Delivery.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Client → App / S3 → Workers → CDN</span>
            <span className={s.stageBadge} data-tone={step.statusTone}>
              Mode: {step.status}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated File Upload Service architecture evolving from naive app proxy to presigned direct S3 multipart uploads, async virus scanning workers, and CDN delivery">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              {/* Client -> App Server (Control Plane or Naive Proxy) */}
              <path
                d="M 142 106 L 194 106"
                stroke={isNaive ? "#a8402f" : "#1e3568"}
                strokeWidth={isNaive ? "3" : "2"}
                strokeDasharray={isDirect ? "4 3" : undefined}
                fill="none"
              />
              {/* App Server -> Metadata DB */}
              <path
                d="M 260 150 L 260 182"
                stroke={isResume ? "#4f3285" : "#4f3285"}
                strokeWidth={isResume ? "2.5" : "1.8"}
                fill="none"
              />
              {/* Naive Proxy: App -> S3 */}
              {isNaive && (
                <path d="M 326 88 L 404 54" stroke="#a8402f" strokeWidth="3" fill="none" />
              )}
              {/* Direct Path: Client -> S3 (bypasses App Server along top!) */}
              {isDirect && (
                <path
                  d="M 80 62 L 80 26 L 372 26 L 372 48 L 404 48"
                  stroke="#244019"
                  strokeWidth={isMultipart ? "2.8" : "2.3"}
                  fill="none"
                />
              )}
              {/* S3 -> Async Workers */}
              <path
                d="M 533 86 L 533 102"
                stroke={hasWorkers ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasWorkers ? "2.3" : "1.4"}
                strokeDasharray={hasWorkers ? undefined : "4 4"}
                fill="none"
              />
              {/* Workers -> CDN */}
              <path
                d="M 533 166 L 533 184"
                stroke={hasCdn ? "#1e3568" : "#d6cfc4"}
                strokeWidth={hasCdn ? "2.3" : "1.4"}
                strokeDasharray={hasCdn ? undefined : "4 4"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              {isNaive ? (
                <>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 142 106 L 194 106" />
                  </circle>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.5s" path="M 326 88 L 404 54" />
                  </circle>
                </>
              ) : (
                <>
                  {/* Control plane tiny ticket dot */}
                  <circle r="3.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path="M 142 106 L 194 106" />
                  </circle>
                  {/* Direct data plane chunk dot(s) */}
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur={isMultipart ? "1.3s" : "1.8s"} repeatCount="indefinite" path="M 80 62 L 80 26 L 372 26 L 372 48 L 404 48" />
                  </circle>
                  {isMultipart && (
                    <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.65s" path="M 80 62 L 80 26 L 372 26 L 372 48 L 404 48" />
                    </circle>
                  )}
                </>
              )}
              {isResume && (
                <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.2s" repeatCount="indefinite" path="M 260 150 L 260 182" />
                </circle>
              )}
              {hasWorkers && (
                <circle r="4.1" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.3s" repeatCount="indefinite" path="M 533 86 L 533 102" />
                </circle>
              )}
              {hasCdn && (
                <circle r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.3s" repeatCount="indefinite" path="M 533 166 L 533 184" />
                </circle>
              )}

              {/* Left: Client / Browser */}
              <rect
                x="18"
                y="62"
                width="124"
                height="136"
                rx="15"
                fill="#dfebf9"
                stroke="#2a2622"
                strokeWidth="1.8"
              />
              <image href="/icons/uploads/cloud-chunk.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="146" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Client Device</text>
              <rect x="28" y="158" width="104" height="28" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="80" y="176" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">
                {isMultipart ? "5 MB Chunks ✓" : isDirect ? "Presigned PUT" : "Streams 10 GB"}
              </text>

              {/* Center-Top: App Server */}
              <rect
                x="194"
                y="48"
                width="132"
                height="102"
                rx="14"
                fill={isNaive ? "#fce0dc" : "#fff"}
                stroke={isNaive ? "#a8402f" : "#2a2622"}
                strokeWidth={isNaive ? "2.2" : "1.8"}
              />
              <image href="/icons/storage/server-node.jpg" x="236" y="54" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="114" textAnchor="middle" fontSize="10.8" fontWeight="800" fill={isNaive ? "#a8402f" : "#2a2622"}>
                App Servers
              </text>
              <rect x="206" y="122" width="108" height="20" rx="8" fill={isNaive ? "#fff" : "#fff3d6"} stroke={isNaive ? "#a8402f" : "#b7852b"} strokeWidth="1.2" />
              <text x="260" y="135" textAnchor="middle" fontSize="8.4" fontWeight="800" fill={isNaive ? "#a8402f" : "#6b4910"}>
                {isNaive ? "OOM / Saturated ✕" : "2 KB Tickets Only"}
              </text>

              {/* Center-Bottom: Metadata DB */}
              <rect
                x="194"
                y="182"
                width="132"
                height="70"
                rx="14"
                fill="#f2eaf9"
                stroke="#4f3285"
                strokeWidth={isResume ? "2.2" : "1.6"}
              />
              <text x="260" y="205" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">Metadata DB</text>
              <text x="260" y="222" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                {isResume ? "Tracks parts 1..N ✓" : "upload_id · status"}
              </text>
              <text x="260" y="238" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#4f3285">
                {hasWorkers ? "PENDING → READY" : "PENDING / PARTS"}
              </text>

              {/* Top-Right: Object Storage (S3) */}
              <rect
                x="404"
                y="18"
                width="258"
                height="68"
                rx="14"
                fill="#e2f2d7"
                stroke="#244019"
                strokeWidth={idx === 1 || idx === 2 ? "2.2" : "1.6"}
              />
              <image href="/icons/storage/object-bucket.jpg" x="414" y="28" width="46" height="46" style={{ mixBlendMode: "multiply" }} />
              <text x="468" y="44" fontSize="11.2" fontWeight="800" fill="#244019">
                {hasWorkers ? "S3 Quarantine → Prod" : "Object Storage (S3)"}
              </text>
              <text x="468" y="62" fontSize="9" fontWeight="700" fill="#4f473f">
                {isMultipart ? "Parallel 5 MB parts + ETag stitch" : "Direct Presigned PUT · 11 9s"}
              </text>

              {/* Middle-Right: Async Queue + Workers */}
              <g opacity={hasWorkers ? 1 : 0.36}>
                <rect
                  x="404"
                  y="102"
                  width="258"
                  height="64"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="126" fontSize="11.2" fontWeight="800" fill="#7b2541">
                  Queue + Virus &amp; Thumb Workers
                </text>
                <text x="420" y="144" fontSize="9" fontWeight="700" fill="#4f473f">
                  SQS / Kafka → Antivirus + Resize → Promote ✓
                </text>
              </g>

              {/* Bottom-Right: Global CDN Edge */}
              <g opacity={hasCdn ? 1 : 0.36}>
                <rect
                  x="404"
                  y="184"
                  width="258"
                  height="68"
                  rx="14"
                  fill="#dfebf9"
                  stroke="#1e3568"
                  strokeWidth={idx === 5 ? "2.2" : "1.6"}
                />
                <text x="420" y="208" fontSize="11.2" fontWeight="800" fill="#1e3568">
                  Global CDN (Content Delivery Network)
                </text>
                <text x="420" y="226" fontSize="9" fontWeight="700" fill="#4f473f">
                  Edge cache (~15 ms) + Signed Cookies for private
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Naive Proxy</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Direct S3</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Async Workers</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />CDN Edge</span>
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
    pill: "1/4 · Small vs Huge",
    state: "5 MB Threshold",
    tone: "info" as const,
    title: "1/4 · Small vs Huge Files",
    sub: "Single PUT (< 5 MB) vs Multipart (> 5 MB)",
    points: [
      "< 5 MB: 1 Presigned PUT — zero chunk overhead",
      "> 5 MB: Parallel Multipart (4–6 chunks at once)",
      "Auto-switch in client SDK based on file.size",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Do not over-engineer tiny 200 KB avatars with 3-step multipart calls! Use a single Presigned PUT for files under 5 MB (Megabytes), and automatically switch to parallel Multipart Uploads for anything larger up to 5 TB (Terabytes).",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Orphan Cleanup",
    state: "24h Lifecycle Rule",
    tone: "warn" as const,
    title: "2/4 · Orphan Chunk Cleanup",
    sub: "Stop silent bills from abandoned uploads",
    points: [
      "Users close tabs mid-upload → hidden S3 parts stay",
      "S3 Lifecycle Rule: AbortIncompleteMultipart (24h)",
      "Async DB sweeper marks stale PENDING → EXPIRED",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Abandoned multipart parts still cost real cloud storage money every month! Always attach an Object Storage Lifecycle Policy (AbortIncompleteMultipartUpload after 24–72 hours) and sweep stale PENDING database rows in the background.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Security Checks",
    state: "Quarantine First",
    tone: "bad" as const,
    title: "3/4 · Security & Malware Defense",
    sub: "Never trust filename extensions",
    points: [
      "Upload to private Quarantine bucket first",
      "Check magic bytes (PDF/PNG) — ignore .jpg name",
      "Antivirus scan + strip EXIF GPS before CDN serve",
    ],
    fill: "#fce0dc",
    stroke: "#a8402f",
    note: "Attackers rename malware.exe to photo.jpg! Always land raw uploads in an isolated Quarantine bucket, verify real file magic bytes, run ClamAV / cloud antivirus scanning, strip sensitive EXIF GPS data, and only then promote clean objects to Production.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Storage Tiers",
    state: "Cut Bills 70%+",
    tone: "db" as const,
    title: "4/4 · Hot vs Cold Storage Tiers",
    sub: "Auto-tier aging files by access pattern",
    points: [
      "Days 0–30: S3 Standard (frequent reads, ~ms)",
      "Days 30–365: Infrequent Access (half the cost)",
      "Year 1+: Glacier Deep Archive (~90% cheaper!)",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Most uploaded files are viewed heavily in week 1 and rarely touched a year later. Use Object Storage Lifecycle Policies to automatically transition objects from Standard → Infrequent Access → Glacier Archive and cut storage spend by 70%+.",
    anchor: { x: 505, y: 256 },
  },
];

export function UploadTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Nail the 4 production trade-offs interviewers probe: Small vs Huge file routing, Orphan Chunk cleanup, Quarantine Malware defense, and Hot-to-Cold Storage Tiering.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core File Upload Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 ? "bad" : "db"}>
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
            <div className={s.pillRowSingle} role="group" aria-label="Upload trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Small versus Huge files, Orphan Cleanup, Security Checks, and Storage Tiers">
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
 * 5. STEP 5 — CHOOSE THE RIGHT UPLOAD STRATEGY (moments: 4)
 * ========================================================================== */

const UPLOAD_CHOOSE_CASES = [
  {
    id: "avatar",
    title: "1 · Profile Avatar",
    signal: "300 KB user photo — needs instant WebP thumbnail on CDN",
    winner: "single" as const,
    winnerTone: "client" as const,
    winnerLabel: "Single PUT + CDN",
    winnerTools: "Presigned PUT · Resize Worker · CDN",
    why: "Under 5 MB (Megabytes), a single Presigned PUT completes in one round-trip with zero multipart ceremony. An async worker strips EXIF GPS data, builds WebP thumbnails, and serves them globally via CDN (Content Delivery Network).",
    switchLater: "Switch to Multipart if users later upload high-resolution RAW camera portfolios over 20 MB.",
    singleNote: "Winner! 1 PUT call · instant resize & CDN",
    multipartNote: "Overkill: 3 extra API calls for 300 KB",
    quarantineNote: "Add fast image-header check before resize",
  },
  {
    id: "video",
    title: "2 · 10 GB Video",
    signal: "4K creator video — must saturate bandwidth & transcode",
    winner: "multipart" as const,
    winnerTone: "server" as const,
    winnerLabel: "Parallel Multipart",
    winnerTools: "50 MB Chunks · Parallel PUT · HLS Worker",
    why: "A single 10 GB (Gigabyte) HTTP PUT will time out or fail at 90%. Splitting into 50 MB parallel chunks saturates uplink speed, retries individual parts cleanly, and triggers async HLS (HTTP Live Streaming) video transcoding.",
    switchLater: "Add S3 Transfer Acceleration or edge ingest POPs when global creators upload from far-away regions.",
    singleNote: "Broken: single PUT times out & restarts at 0%",
    multipartNote: "Winner! 4–6 parallel chunks + async HLS",
    quarantineNote: "Run async container inspection after stitch",
  },
  {
    id: "medical",
    title: "3 · Medical PDF",
    signal: "Regulated patient lab report — strict privacy & virus safety",
    winner: "quarantine" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Quarantine + KMS",
    winnerTools: "Quarantine · AV Scan · KMS · Signed GET",
    why: "Regulated PDFs (Portable Document Formats) must never be public! Land in a private Quarantine bucket encrypted with KMS (Key Management Service), verify magic bytes + antivirus scan, and serve downloads only via 60-second RBAC (Role-Based Access Control) Signed GET URLs.",
    switchLater: "Add immutable Object Lock (WORM — Write Once Read Many) retention rules for multi-year compliance audits.",
    singleNote: "Unsafe: public CDN leaks private records!",
    multipartNote: "Use only if scans exceed 5 MB; still needs AV",
    quarantineNote: "Winner! Private AV scan + KMS + Signed GET",
  },
  {
    id: "mobile",
    title: "4 · Mobile Drop-Out",
    signal: "Commuter on flaky 4G subway — connection drops every 20s",
    winner: "multipart" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Resumable 5 MB",
    winnerTools: "5 MB Parts · ListParts · SHA-256",
    why: "Small 5 MB (Megabyte) resumable chunks (or tus protocol) finish before a tunnel drop. When signal returns, the mobile SDK queries completed parts, skips already-saved chunks, and validates SHA-256 checksums without losing progress.",
    switchLater: "Dynamically adapt chunk size (5 MB on 4G, 25 MB on fiber Wi-Fi) based on measured uplink throughput.",
    singleNote: "Fails repeatedly on every tunnel disconnect",
    multipartNote: "Winner! Resumes from last saved 5 MB part",
    quarantineNote: "Keep quarantine scan async after final part",
  },
] as const;

export function UploadChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), UPLOAD_CHOOSE_CASES.length - 1);
  const c = UPLOAD_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "single",
      label: "Single Presigned PUT + CDN",
      icon: "/icons/uploads/presigned-key.jpg",
      y: 18,
      note: c.singleNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "single",
    },
    {
      key: "multipart",
      label: "Parallel Multipart + Resumable Chunks",
      icon: "/icons/uploads/cloud-chunk.jpg",
      y: 74,
      note: c.multipartNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "multipart",
    },
    {
      key: "quarantine",
      label: "Quarantine Bucket + AV Scan + Signed GET",
      icon: "/icons/storage/object-bucket.jpg",
      y: 130,
      note: c.quarantineNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "quarantine",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world File Upload scenarios — Profile Avatar, 10 GB Video, Medical PDF, and Mobile Drop-Out — to the winning upload, security, and delivery pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {UPLOAD_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning file upload strategy comparison for ${c.title}`}>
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
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the File Upload Hub: Start by splitting Control Plane (tiny 2 KB JSON tickets) from Data Plane (bytes go straight to Object Storage), then walk the 3 branches — Presigned URL Pass, Multipart & Resumable Chunks, and Quarantine Security + Orphan Cleanup.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Presigned URL",
    say: "Point at Branch 1 (Direct Presigned Pass): Never proxy gigabytes through App Servers! The App Server checks auth and quota, logs PENDING in the Metadata DB, and returns a 15-minute HMAC-SHA256 Presigned URL locked to one exact bucket key and max file size.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Network Drops",
    say: "Point at Branch 2 (Multipart & Resume): For files over 5 MB (Megabytes), split into parallel 5 MB–100 MB chunks. If Wi-Fi drops at 60%, the client calls ListParts, skips already-uploaded chunks, retries only the missing part, and verifies SHA-256 / ETag checksums.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Virus Safety",
    say: "Point above Branch 2 wire: Land raw user files in a private Quarantine bucket first — never public! An ObjectCreated event triggers async workers to verify magic bytes, run antivirus scanning, and strip EXIF metadata before promoting clean files to Production and CDN.",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q4 · Orphan Files",
    say: "Point at Branch 3 (Security & Lifecycle): When users abandon uploads mid-way, attach an S3 Lifecycle Policy (AbortIncompleteMultipartUpload after 24–72 hours) to delete orphan chunks automatically, run a DB sweeper for stale PENDING rows, and tier cold files to Glacier.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why use Presigned URLs instead of uploading through App Servers?",
    a: "Bypassing App Servers prevents RAM/socket exhaustion and double bandwidth bills; App Servers only sign ~2 KB 15-minute tickets.",
  },
  {
    tab: 2,
    q: "Q2 · How do you handle a 10 GB video when mobile Wi-Fi drops at 60%?",
    a: "Use parallel Multipart 5 MB chunks + ETag/SHA-256 checksums; on reconnect, call ListParts to skip saved parts and resume cleanly.",
  },
  {
    tab: 3,
    q: "Q3 · How do you stop attackers from uploading malware disguised as .jpg?",
    a: "Upload into a private Quarantine bucket first, trigger async workers to check magic bytes + antivirus scan, and promote only clean files.",
  },
  {
    tab: 4,
    q: "Q4 · How do you clean up abandoned partial uploads so S3 bills stay low?",
    a: "Enable an Object Storage Lifecycle rule (AbortIncompleteMultipartUpload after 24–72h) plus an async DB sweeper for stale PENDING rows.",
  },
] as const;

const PITCH_30S =
  "A scalable File Upload Service separates the Control Plane from the Data Plane so raw file bytes never touch App Servers. First, the client calls POST /uploads/init (~2 KB JSON); the App Server verifies auth and quota, writes a PENDING row in the Metadata DB, and returns a 15-minute Presigned URL (Uniform Resource Locator) scoped to one bucket key and max size. For files under 5 MB (Megabytes), the client runs a single direct PUT to Object Storage; for larger files up to 10 GB+, it splits them into parallel 5 MB–100 MB Multipart chunks with SHA-256 checksums so dropped connections resume from the last saved part via ListParts. All raw files land in a private Quarantine bucket first, triggering an asynchronous Message Queue for magic-byte verification, antivirus scanning, and thumbnail or video transcoding before promoting clean files to Production and a global CDN (Content Delivery Network). Finally, a 24-hour S3 Lifecycle rule aborts abandoned orphan chunks and auto-tiers cold files to archive storage.";

const MEMORY_PILLS = [
  "Control Plane (2 KB Ticket) vs Data Plane (Bytes)",
  "15-Min Presigned URL = Zero App RAM Bottleneck",
  "< 5 MB Single PUT · > 5 MB Parallel Multipart",
  "ListParts + SHA-256 = Resume After Wi-Fi Drop",
  "Quarantine Bucket → Async AV Scan → CDN Ready",
  "24h Lifecycle Rule Aborts Orphan Chunks",
];

export function UploadInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showPresigned = idx === 0 || idx === 1;
  const showMultipart = idx === 0 || idx === 2 || idx === 3;
  const showLifecycle = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch File Upload Service whiteboard: connect the core service to Direct Presigned URLs, Resumable Multipart Chunks, and Quarantine Security + Orphan Lifecycle Cleanup.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting File Upload Hub to Direct Presigned Pass, Multipart and Resume, and Security and Lifecycle">
          {/* Dynamic outer-rim anchor (flush on top/bottom rims, never inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: File Upload Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/uploads/presigned-key.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">File Upload Hub</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Control vs Data Plane</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showPresigned ? "#b7852b" : "#d6cfc4"} strokeWidth={showPresigned ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showMultipart ? "#244019" : "#d6cfc4"} strokeWidth={showMultipart ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showLifecycle ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showLifecycle ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showPresigned && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showMultipart && idx !== 3 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showLifecycle && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Virus Safety badge on Branch 2 wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 3 && (
            <g>
              <rect x="192" y="120" width="148" height="24" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#7b2541">
                Quarantine → AV → Ready
              </text>
            </g>
          )}

          {/* Branch 1: Direct Presigned Pass */}
          <g opacity={showPresigned ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/uploads/presigned-key.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Direct Presigned Pass</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">App signs 15m URL · Bytes skip App</text>
          </g>

          {/* Branch 2: Multipart & Resume */}
          <g opacity={showMultipart ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/uploads/cloud-chunk.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Multipart &amp; Resume</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">5 MB chunks · ListParts + SHA-256</text>
          </g>

          {/* Branch 3: Security & Lifecycle */}
          <g opacity={showLifecycle ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/object-bucket.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Security &amp; Lifecycle</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Quarantine AV · 24h Abort · CDN</text>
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
          <small>Step 1 · Split Planes</small>
          <span>App Server signs 15-min Presigned URLs (~2 KB JSON); raw bytes go straight to S3.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Chunk &amp; Resume</small>
          <span>Use single PUT under 5 MB; parallel 5 MB Multipart chunks + SHA-256 + ListParts above.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Scan &amp; Clean</small>
          <span>Quarantine → Async Virus Scan &amp; Thumbs → CDN, plus 24h Lifecycle orphan cleanup.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I split the Control Plane from the Data Plane: App Servers authenticate and return 15-minute Presigned URLs, clients upload parallel 5 MB Multipart chunks with SHA-256 checksums straight into a private Quarantine bucket, async workers scan malware and build thumbnails before promoting to CDN, and a 24-hour S3 Lifecycle rule aborts abandoned chunks.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just POST the 10 GB video directly to my Node.js App Server, save it to local disk, check the .mp4 filename extension, and forward it to S3.&rdquo;
        </div>
      </div>
    </div>
  );
}
