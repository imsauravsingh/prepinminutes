"use client";

/*
 * Bespoke white-stage visual scenes for Design a Video Streaming Platform (YouTube):
 *   0. VideoIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Pick Video, Auto Quality, Smooth Play
 *   1. VideoPillarsScene   (Step 2, moments: 2) — Transcode Pipeline (Upload) vs Adaptive Streaming (Watch) + At a glance 4-pointer card + animated mini overview SVG
 *   2. VideoSizingScene    (Step 3, moments: 6) — Scope, 500M Hours/mo, Upload vs Watch Ratio, Storage per Video, CDN Egress Math, Bitrate Ladder
 *   3. VideoArchScene      (Step 5, moments: 6) — Naive Single MP4, Resumable Upload, Chunk Transcode DAG, HLS Segments, Edge CDN Cache, Watch Analytics
 *   4. VideoTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: 4K vs 360p Ladder, Push vs Pull CDN, Pre-warm Hot Videos, Codec Savings
 *   5. VideoChooseScene    (Step 7, moments: 4) — On-Demand YouTube, Live Sports, Short Reels Feed, Private Course Video
 *   6. VideoInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./VideoScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS VIDEO STREAMING? (Live Video Player ↔ Chunk Delivery Shelf)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Pick Video", "3 · Auto Quality", "4 · Smooth Play"] as const;

type QualityLevel = "360p" | "720p" | "1080p";

const QUALITY_OPTIONS: readonly {
  id: QualityLevel;
  label: string;
  desc: string;
  size: string;
  tone: "info" | "warn" | "ok";
  stroke: string;
}[] = [
  { id: "360p", label: "360p", desc: "Light · Weak signal", size: "0.4 MB", tone: "info", stroke: "#1e3568" },
  { id: "720p", label: "720p", desc: "Medium · Busy 4G", size: "1.0 MB", tone: "warn", stroke: "#b7852b" },
  { id: "1080p", label: "1080p", desc: "Crisp · Fast Wi-Fi", size: "2.0 MB", tone: "ok", stroke: "#244019" },
] as const;

const WIFI_PROFILES = [
  {
    id: "strong",
    label: "Strong Wi-Fi",
    bars: 3,
    autoQuality: "1080p" as QualityLevel,
    tone: "ok" as const,
    note: "Fast home Wi-Fi — crisp full-screen picture",
  },
  {
    id: "busy",
    label: "Busy 4G",
    bars: 2,
    autoQuality: "720p" as QualityLevel,
    tone: "warn" as const,
    note: "Crowded café signal — steps smoothly to 720p",
  },
  {
    id: "subway",
    label: "Subway 1-Bar",
    bars: 1,
    autoQuality: "360p" as QualityLevel,
    tone: "bad" as const,
    note: "Weak tunnel bars — drops to light 360p so audio never pauses",
  },
] as const;

const CHUNK_LIST = [
  { id: 1, label: "Chunk 1", span: "0:00–0:04" },
  { id: 2, label: "Chunk 2", span: "0:04–0:08" },
  { id: 3, label: "Chunk 3", span: "0:08–0:12" },
] as const;

function WifiBarsIcon({ bars, color }: { bars: number; color: string }) {
  return (
    <svg width="14" height="11" viewBox="0 0 14 11" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="1" y="7" width="3" height="4" rx="1" fill={bars >= 1 ? color : "#d6cfc4"} />
      <rect x="5.5" y="4" width="3" height="7" rx="1" fill={bars >= 2 ? color : "#d6cfc4"} />
      <rect x="10" y="1" width="3" height="10" rx="1" fill={bars >= 3 ? color : "#d6cfc4"} />
    </svg>
  );
}

export function VideoIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [override, setOverride] = useState<{
    at: number;
    wifiIdx?: number;
    quality?: QualityLevel | null;
    playing?: boolean;
    scrubPct?: number;
  } | null>(null);

  const cur = override && override.at === step ? override : null;

  // Step-synced defaults (fresher sees the full story automatically on Next)
  const defaultWifiIdx = step === 0 || step === 2 ? 2 : 0;
  const wifiIdx = cur?.wifiIdx ?? defaultWifiIdx;
  const wifi = WIFI_PROFILES[wifiIdx];

  const isPain = step === 0;
  const isPlaying = cur?.playing ?? !isPain;
  const manualQuality = cur?.quality ?? null;
  const activeQuality: QualityLevel = isPain ? "1080p" : (manualQuality ?? wifi.autoQuality);
  const qualityMeta = QUALITY_OPTIONS.find((q) => q.id === activeQuality) ?? QUALITY_OPTIONS[2];
  const isAutoMode = manualQuality === null;

  const defaultScrub = step === 0 ? 8 : step === 1 ? 26 : step === 2 ? 58 : 84;
  const scrubPct = cur?.scrubPct ?? defaultScrub;
  const bufferPct = isPain ? 8 : Math.min(100, scrubPct + 20);

  const timeLabel =
    isPain
      ? "0:00 / 10:00"
      : scrubPct < 35
        ? "0:08 / 10:00"
        : scrubPct < 70
          ? "4:12 / 10:00"
          : "7:45 / 10:00";

  // Highlight Player on Pain, Auto Quality, Smooth Play; highlight Tiny Video Pieces Shelf on Step 2 (Pick Video)
  const focusShelf = step === 1;

  const handleTogglePlay = () => {
    if (isPain) {
      onPick?.(1);
      return;
    }
    setOverride({
      at: step,
      wifiIdx,
      quality: manualQuality,
      playing: !isPlaying,
      scrubPct,
    });
  };

  const handlePickWifi = (idx: number) => {
    if (isPain) {
      onPick?.(2);
      setOverride({ at: 2, wifiIdx: idx, quality: null, playing: true });
      return;
    }
    setOverride({
      at: step,
      wifiIdx: idx,
      quality: null, // return to Auto so user sees automatic quality adaptation
      playing: true,
      scrubPct,
    });
  };

  const handlePickQuality = (q: QualityLevel) => {
    if (isPain) {
      onPick?.(2);
      setOverride({ at: 2, wifiIdx, quality: q, playing: true });
      return;
    }
    setOverride({
      at: step,
      wifiIdx,
      quality: q,
      playing: isPlaying,
      scrubPct,
    });
  };

  const handleScrub = (pct: number) => {
    if (isPain) {
      onPick?.(1);
      return;
    }
    setOverride({
      at: step,
      wifiIdx,
      quality: manualQuality,
      playing: true,
      scrubPct: Math.min(94, Math.max(8, pct)),
    });
  };

  const chunkQualityFor = (chunkIdx: number): QualityLevel => {
    if (isPain) return "1080p";
    // On Step 2 (Auto Quality) with weak signal, show Chunk 1 at 1080p before the dip, then Chunk 2 & 3 auto-dipping!
    if (step === 2 && isAutoMode && wifiIdx > 0 && chunkIdx === 0) return "1080p";
    return activeQuality;
  };

  const chunkStateFor = (chunkIdx: number): "buffered" | "flowing" | "queued" => {
    if (step === 1) return chunkIdx === 0 ? "buffered" : chunkIdx === 1 ? "flowing" : "queued";
    if (step === 2) return chunkIdx === 0 ? "buffered" : chunkIdx === 1 ? "buffered" : "flowing";
    return chunkIdx < 2 ? "buffered" : "flowing";
  };

  const wifiColor = wifi.tone === "ok" ? "#244019" : wifi.tone === "warn" ? "#9a6b16" : "#a8402f";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          Watch how everyday video streaming turns a <b>frozen spinning wheel</b> into <b>instant playback</b> fed by tiny video pieces — try tapping <b>Play/Pause</b>, switching <b>Wi-Fi strength</b>, or clicking <b>360p / 720p / 1080p</b>!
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

        <div className={s.videoDemoGrid}>
          {/* LEFT: LIVE VIDEO PLAYER TABLET / PHONE */}
          <div
            className={s.playerDevice}
            data-focus={!focusShelf}
            data-smooth={step === 3 && !focusShelf}
            data-point-now={!focusShelf ? "" : undefined}
            data-point-under={!focusShelf ? "" : undefined}
            onClick={() => onPick?.(step === 1 ? 2 : step)}
          >
            <div className={s.playerCamera} aria-hidden="true" />
            <div className={s.playerScreen}>
              {/* App status bar */}
              <div className={s.playerTopBar}>
                <div className={s.playerBrand}>
                  <span className={s.playerDot} aria-hidden="true">▶</span>
                  <span>Streamly · 10-Min Garlic Pasta</span>
                </div>
                <span className={s.wifiStatusPill} data-tone={wifi.tone}>
                  <WifiBarsIcon bars={wifi.bars} color={wifiColor} />
                  <span>{wifi.label}</span>
                </span>
              </div>

              {/* LIVE ANIMATED VIDEO VIEWPORT */}
              <div className={s.videoViewportWrap}>
                <svg
                  className={s.videoViewport}
                  viewBox="0 0 280 124"
                  role="img"
                  aria-label={
                    isPain
                      ? "Stalled video player with endless spinning loading wheel at 8 percent"
                      : `Smoothly playing cooking video at ${activeQuality} quality`
                  }
                >
                  {/* Warm sunlit kitchen wall & table */}
                  <rect x="0" y="0" width="280" height="124" fill={isPain ? "#e9e2d8" : "#fdf8ee"} />
                  <rect x="0" y="84" width="280" height="40" fill={isPain ? "#d7cec1" : "#efe3ce"} />
                  {/* Kitchen window */}
                  <rect x="18" y="16" width="66" height="52" rx="7" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1.5" />
                  <line x1="51" y1="16" x2="51" y2="68" stroke="#fff" strokeWidth="2.5" />
                  <line x1="18" y1="42" x2="84" y2="42" stroke="#fff" strokeWidth="2.5" />
                  {/* Hanging herb shelf */}
                  <rect x="192" y="24" width="66" height="7" rx="3.5" fill="#d7c2a3" stroke="#2a2622" strokeWidth="1.1" />
                  <circle cx="208" cy="18" r="7" fill="#e2f2d7" stroke="#244019" strokeWidth="1.1" />
                  <circle cx="238" cy="18" r="6" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.1" />

                  {/* Steaming pasta bowl in center */}
                  <g transform="translate(140, 82)">
                    <ellipse cx="0" cy="12" rx="44" ry="8" fill="rgba(42,38,34,0.1)" />
                    {/* Pasta mound */}
                    <path d="M -32 -4 Q -16 -24 0 -18 Q 16 -26 32 -4 Z" fill="#f7d27a" stroke="#2a2622" strokeWidth="1.4" />
                    <circle cx="-10" cy="-10" r="3.2" fill="#e07a5f" />
                    <circle cx="11" cy="-9" r="3" fill="#6b9e4b" />
                    <circle cx="2" cy="-15" r="2.6" fill="#e07a5f" />
                    {/* Ceramic bowl */}
                    <path d="M -38 -4 L 38 -4 Q 32 16 0 16 Q -32 16 -38 -4 Z" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                    <path d="M -34 2 L 34 2" stroke="#dfebf9" strokeWidth="2.5" />

                    {/* Animated rising steam when smoothly playing */}
                    {isPlaying && !isPain && (
                      <g stroke="#b7852b" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.72">
                        <path d="M -14 -24 Q -18 -34 -12 -42">
                          <animate attributeName="opacity" values="0.15;0.85;0.15" dur="1.8s" repeatCount="indefinite" />
                          <animateTransform attributeName="transform" type="translate" values="0 4;0 -5;0 4" dur="1.8s" repeatCount="indefinite" />
                        </path>
                        <path d="M 0 -26 Q 5 -37 -1 -46">
                          <animate attributeName="opacity" values="0.85;0.2;0.85" dur="2.1s" repeatCount="indefinite" />
                          <animateTransform attributeName="transform" type="translate" values="0 3;0 -6;0 3" dur="2.1s" repeatCount="indefinite" />
                        </path>
                        <path d="M 14 -24 Q 10 -34 16 -42">
                          <animate attributeName="opacity" values="0.25;0.85;0.25" dur="1.6s" repeatCount="indefinite" />
                          <animateTransform attributeName="transform" type="translate" values="0 5;0 -4;0 5" dur="1.6s" repeatCount="indefinite" />
                        </path>
                      </g>
                    )}
                  </g>

                  {/* Soft quality clarity overlay when 360p (lightweight softer look) */}
                  {!isPain && activeQuality === "360p" && (
                    <rect x="0" y="0" width="280" height="124" fill="rgba(255,255,255,0.16)" />
                  )}

                  {/* Top-right live quality badge inside video frame */}
                  <g transform="translate(208, 10)">
                    <rect
                      x="0"
                      y="0"
                      width="62"
                      height="18"
                      rx="9"
                      fill={isPain ? "#fce0dc" : activeQuality === "1080p" ? "#e2f2d7" : activeQuality === "720p" ? "#fff3d6" : "#dfebf9"}
                      stroke="#2a2622"
                      strokeWidth="1.2"
                    />
                    <text x="31" y="12" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#2a2622">
                      {isPain ? "STUCK" : `${activeQuality}${isAutoMode ? " Auto" : ""}`}
                    </text>
                  </g>

                  {/* Top-left live status pill when playing */}
                  {!isPain && (
                    <g transform="translate(10, 10)">
                      <rect
                        x="0"
                        y="0"
                        width={wifiIdx === 2 && isAutoMode ? 148 : 112}
                        height="18"
                        rx="9"
                        fill="#fff"
                        stroke="#2a2622"
                        strokeWidth="1.2"
                      />
                      <circle cx="10" cy="9" r="3.2" fill={isPlaying ? "#3d6b26" : "#b7852b"} />
                      <text x="18" y="12" fontSize="8.1" fontWeight="800" fill="#2a2622">
                        {!isPlaying
                          ? "Paused · Buffered"
                          : wifiIdx === 2 && isAutoMode
                            ? "Auto-dipped · No freeze!"
                            : step === 3
                              ? "Crisp 1080p · Smooth"
                              : "Playing · < 1s start"}
                      </text>
                    </g>
                  )}

                  {/* STEP 0 PAIN OVERLAY: Endless Spinning Buffer Wheel */}
                  {isPain && (
                    <g>
                      <rect x="0" y="0" width="280" height="124" fill="rgba(42, 38, 34, 0.44)" />
                      <g transform="translate(140, 52)">
                        <circle r="21" fill="#fff" stroke="#a8402f" strokeWidth="2" />
                        <circle r="13" fill="none" stroke="#f4d0ca" strokeWidth="3.2" />
                        <circle
                          r="13"
                          fill="none"
                          stroke="#a8402f"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeDasharray="24 58"
                        >
                          <animateTransform
                            attributeName="transform"
                            type="rotate"
                            from="0 0 0"
                            to="360 0 0"
                            dur="0.95s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      </g>
                      <rect x="44" y="84" width="192" height="22" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                      <text x="140" y="98.5" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">
                        Loading 8% · Downloading full 2 GB file…
                      </text>
                    </g>
                  )}

                  {/* PAUSED OVERLAY (only when user taps Pause on steps 1–3) */}
                  {!isPain && !isPlaying && (
                    <g>
                      <rect x="0" y="0" width="280" height="124" fill="rgba(42, 38, 34, 0.22)" />
                      <circle cx="140" cy="62" r="18" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                      <polygon points="135,54 149,62 135,70" fill="#2a2622" />
                    </g>
                  )}
                </svg>
              </div>

              {/* INTERACTIVE TIMELINE SCRUB + BUFFER BAR + PLAY/PAUSE + QUALITY CHIPS */}
              <div className={s.playerControls}>
                {/* Timeline scrub track with ahead-buffer bar */}
                <div className={s.timelineRow}>
                  <button
                    type="button"
                    className={s.timelineTrack}
                    aria-label="Scrub video timeline"
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                      handleScrub(pct);
                    }}
                  >
                    <span
                      className={s.bufferFill}
                      data-stalled={isPain}
                      style={{ width: `${bufferPct}%` }}
                    />
                    <span
                      className={s.playedFill}
                      data-stalled={isPain}
                      data-playing={isPlaying && !isPain}
                      style={{ width: `${scrubPct}%` }}
                    />
                    <span
                      className={s.scrubThumb}
                      data-stalled={isPain}
                      style={{ left: `${scrubPct}%` }}
                    />
                  </button>
                  <div className={s.timelineLegend}>
                    <span>{timeLabel}</span>
                    <span className={s.bufferLegendTag} data-stalled={isPain}>
                      {isPain ? "0 chunks buffered" : `Buffered ahead (${bufferPct}%)`}
                    </span>
                  </div>
                </div>

                {/* Play/Pause + Clickable Quality Chips (360p / 720p / 1080p) */}
                <div className={s.controlBarRow}>
                  <button
                    type="button"
                    className={s.playToggleBtn}
                    data-pain={isPain}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTogglePlay();
                    }}
                  >
                    {isPain ? "▶ Stream Smart" : isPlaying ? "⏸ Pause" : "▶ Play"}
                  </button>

                  <div className={s.qualityChipGroup} role="group" aria-label="Video picture quality">
                    {QUALITY_OPTIONS.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        className={s.qualityChip}
                        aria-pressed={!isPain && activeQuality === q.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePickQuality(q.id);
                        }}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wi-Fi Strength Toggle */}
                <div className={s.wifiToggleRow} role="group" aria-label="Wi-Fi signal strength">
                  <span className={s.wifiToggleLabel}>Signal:</span>
                  <div className={s.wifiToggleBtns}>
                    {WIFI_PROFILES.map((p, i) => (
                      <button
                        key={p.id}
                        type="button"
                        className={s.wifiBtn}
                        data-tone={p.tone}
                        aria-pressed={wifiIdx === i}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePickWifi(i);
                        }}
                      >
                        <WifiBarsIcon
                          bars={p.bars}
                          color={p.tone === "ok" ? "#244019" : p.tone === "warn" ? "#9a6b16" : "#a8402f"}
                        />
                        <span>{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CENTER: LIVE CHUNK DELIVERY BRIDGE */}
          <div className={s.chunkBridge} aria-hidden="true">
            <span className={s.bridgeLabel} data-tone={isPain ? "pain" : wifiIdx === 2 && isAutoMode ? "warn" : "ok"}>
              {isPain ? "Blocked" : !isPlaying ? "Paused" : step === 2 ? "Auto dip" : "Live flow"}
            </span>

            <svg className={s.bridgeSvg} viewBox="0 0 64 56">
              {isPain ? (
                <>
                  <path d="M 60 28 L 8 28" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="4 4" fill="none" />
                  <rect x="20" y="16" width="24" height="24" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="32" y="31" textAnchor="middle" fontSize="8" fontWeight="800" fill="#7c271b">2GB</text>
                </>
              ) : (
                <>
                  <path d="M 60 28 L 8 28" stroke={qualityMeta.stroke} strokeWidth="2.4" strokeDasharray="4 3" fill="none" />
                  <polygon points="6,28 14,23 14,33" fill={qualityMeta.stroke} />
                  {isPlaying && (
                    <>
                      <g>
                        <rect x="-8" y="-6" width="16" height="12" rx="3.5" fill={activeQuality === "1080p" ? "#e2f2d7" : activeQuality === "720p" ? "#fff3d6" : "#dfebf9"} stroke={qualityMeta.stroke} strokeWidth="1.4" />
                        <text x="0" y="2.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#2a2622">4s</text>
                        <animateMotion dur="1.7s" repeatCount="indefinite" path="M 56 28 L 12 28" />
                      </g>
                      <g>
                        <rect x="-8" y="-6" width="16" height="12" rx="3.5" fill={activeQuality === "1080p" ? "#e2f2d7" : activeQuality === "720p" ? "#fff3d6" : "#dfebf9"} stroke={qualityMeta.stroke} strokeWidth="1.4" />
                        <text x="0" y="2.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#2a2622">4s</text>
                        <animateMotion dur="1.7s" begin="-0.85s" repeatCount="indefinite" path="M 56 28 L 12 28" />
                      </g>
                    </>
                  )}
                </>
              )}
            </svg>

            <span className={s.bridgeSub}>
              {isPain ? "1 giant file" : `${qualityMeta.size} / clip`}
            </span>
          </div>

          {/* RIGHT: TINY VIDEO PIECES SHELF */}
          <div
            className={s.shelfFrame}
            data-focus={focusShelf}
            data-point-now={focusShelf ? "" : undefined}
            data-point-under={focusShelf ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step < 3 ? step + 1 : 3)}
          >
            <div className={s.shelfHeader} data-pain={isPain}>
              <span>{isPain ? "Old Way · 1 Giant File" : "Tiny Video Pieces Shelf"}</span>
              <span className={s.shelfPill} data-tone={isPain ? "bad" : "ok"}>
                {isPain ? "2 GB Blob" : "4-sec clips"}
              </span>
            </div>

            <div className={s.shelfBody}>
              {isPain ? (
                <div className={s.giantFileCard}>
                  <div className={s.giantFileTop}>
                    <b>garlic-pasta-full.mp4</b>
                    <span className={s.qualityBadge} data-tone="bad">2,000 MB</span>
                  </div>
                  <div className={s.giantProgressTrack}>
                    <div className={s.giantProgressFill} />
                  </div>
                  <p className={s.giantFileNote}>
                    Your phone tries to download the entire 10-minute file in one gulp. On weak data, it gets stuck spinning at 8%!
                  </p>
                  <button
                    type="button"
                    className={s.playActionBtn}
                    data-hot="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick?.(1);
                    }}
                  >
                    Split into Tiny Pieces →
                  </button>
                </div>
              ) : (
                <>
                  {/* 3 ready clarity rows */}
                  <div className={s.clarityStrip}>
                    {QUALITY_OPTIONS.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        className={s.clarityPill}
                        aria-pressed={activeQuality === q.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePickQuality(q.id);
                        }}
                      >
                        <b>{q.label}</b>
                        <small>{q.size}</small>
                      </button>
                    ))}
                  </div>

                  {/* Chunk 1 · Chunk 2 · Chunk 3 flowing smoothly into player buffer */}
                  <div className={s.chunkShelfList}>
                    {CHUNK_LIST.map((chunk, ci) => {
                      const q = chunkQualityFor(ci);
                      const state = chunkStateFor(ci);
                      const size = QUALITY_OPTIONS.find((o) => o.id === q)?.size ?? "2.0 MB";
                      return (
                        <div key={chunk.id} className={s.shelfChunkCard} data-state={state}>
                          <div className={s.shelfChunkLeft}>
                            <span className={s.chunkOrderDot} data-state={state}>{chunk.id}</span>
                            <div className={s.shelfChunkMeta}>
                              <b>{chunk.label} · {chunk.span}</b>
                              <small>{size} · {q === "1080p" ? "Crisp" : q === "720p" ? "Medium" : "Light"}</small>
                            </div>
                          </div>
                          <div className={s.shelfChunkRight}>
                            <span className={s.chunkQualTag} data-q={q}>{q}</span>
                            <span className={s.chunkFlowTag} data-state={state}>
                              {state === "buffered" ? "In buffer ✓" : state === "flowing" ? "← Flowing" : "Next up"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom plain-English payoff pill */}
                  <div className={s.shelfStatusNote} data-tone={step === 2 && wifiIdx > 0 ? "warn" : "ok"}>
                    {step === 1 && "✓ Chunk 1 arrived in < 1 sec — playback starts right away!"}
                    {step === 2 &&
                      (wifiIdx > 0
                        ? `✓ Signal dipped — next piece switched to ${activeQuality} with zero freeze!`
                        : "✓ Fast Wi-Fi — keeping crisp 1080p pieces flowing smoothly!")}
                    {step === 3 && "✓ Signal recovered — crisp 1080p pieces fill the buffer bar!"}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Starts in &lt; 1 sec</span>
              <span className={s.introBenefitPill}>Auto quality</span>
              <span className={s.introBenefitPill}>Saves mobile data</span>
              <span className={s.introBenefitPill}>Zero freezing</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>YouTube</span>
              <span className={s.introAppPill}>Netflix</span>
              <span className={s.introAppPill}>Twitch</span>
              <span className={s.introAppPill}>Vimeo</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full viewer experience! Ready to see how engineers build it?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PATHS: TRANSCODE (UPLOAD) vs ADAPTIVE STREAMING (WATCH)
 * ========================================================================== */

const VIDEO_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Transcode Pipeline (Upload)",
    icon: "/icons/video/play-reel.jpg",
    badge: "POST /upload",
    meta: "Split one raw creator upload into 4-second chunks and encode 360p–4K versions in parallel",
    heading: "Transcode Pipeline (Upload) — At a glance",
    tag: "Write Path · Async DAG",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a restaurant prep kitchen slicing one giant loaf into small, ready-to-serve portions in mild, medium, and crisp sizes before dinner rush.",
      },
      {
        label: "What happens",
        text: "Creator uploads chunks via a pre-signed URL (Uniform Resource Locator) straight to Object Storage; a DAG (Directed Acyclic Graph) of workers transcodes chunks in parallel.",
      },
      {
        label: "Traffic & budget",
        text: "Creators upload ~500 hours of video every minute, so encoding runs asynchronously in the background while the creator sees a live progress bar.",
      },
      {
        label: "Core guarantee",
        text: "Resumable chunked uploads survive Wi-Fi drops, and parallel chunk encoding turns a 2-hour sequential job into a 3-minute finish.",
      },
    ],
    pro: "Pre-encoding every resolution once at upload time means millions of viewers never burn origin CPU (Central Processing Unit) during playback.",
    con: "Storing 5–6 resolution renditions multiplies raw storage by ~3× and consumes heavy GPU/CPU transcoding compute.",
  },
  {
    id: "server" as const,
    title: "2 · Adaptive Streaming (Watch)",
    icon: "/icons/video/adaptive-bars.jpg",
    badge: "GET /seg-04.ts",
    meta: "Fetch tiny 4-second chunks from nearby edge servers and auto-switch quality every segment",
    heading: "Adaptive Streaming (Watch) — At a glance",
    tag: "Read Path · 200:1+ Hot",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a conveyor-belt sushi bar: you grab one fresh plate at a time and pick a lighter plate whenever your hands get full.",
      },
      {
        label: "What happens",
        text: "Player downloads a tiny HLS (HTTP Live Streaming) or DASH (Dynamic Adaptive Streaming over HTTP) manifest, then uses ABR (Adaptive Bitrate) logic to pick 360p–4K for each 4-second segment.",
      },
      {
        label: "200:1+ Watch-Heavy Ratio",
        text: "One uploaded video can be watched millions of times — CDN (Content Delivery Network) edge servers absorb 95%+ of segment reads right inside local ISP (Internet Service Provider) networks.",
      },
      {
        label: "Latency target",
        text: "Under 500 ms (milliseconds) time-to-first-frame from a nearby CDN edge PoP (Point of Presence), with zero re-buffering mid-video.",
      },
    ],
    pro: "Immutable 4-second HTTP (Hypertext Transfer Protocol) chunks cache effortlessly on standard CDN edges worldwide.",
    con: "Bandwidth egress is the #1 cost driver — even a small drop in CDN cache-hit rate floods origin storage with terabits per second.",
  },
] as const;

export function VideoPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), VIDEO_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = VIDEO_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a video streaming platform into two totally different pipelines: a heavy asynchronous <b>Transcode Pipeline (Upload)</b> and an ultra-fast edge-cached <b>Adaptive Streaming (Watch)</b> path running at a 200:1+ read-to-write ratio.
        </span>
      </div>

      <div className={s.grid2}>
        {VIDEO_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Upload transcode pipeline: Raw MP4 uploads to Object Storage, splits into parallel DAG transcode workers for 360p to 4K, and outputs HLS segments">
              {/* Wires painted BEFORE nodes */}
              <path d="M 148 59 L 204 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 352 59 L 408 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 550 59 L 584 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 148 59 L 204 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 352 59 L 408 59" />
              </circle>

              {/* Creator Upload */}
              <rect x="14" y="22" width="134" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="81" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Creator Upload</text>
              <text x="81" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Resumable chunks</text>
              <text x="81" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Pre-signed URL</text>

              {/* Raw Object Storage */}
              <rect x="204" y="22" width="148" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="278" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Raw Bucket</text>
              <text x="278" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Split into GOPs</text>
              <text x="278" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Trigger DAG queue</text>

              {/* Transcode DAG */}
              <rect x="408" y="18" width="142" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="479" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Transcode DAG</text>
              <text x="479" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">360p · 720p · 1080p</text>
              <text x="479" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Parallel workers ✓</text>

              {/* Ready */}
              <rect x="584" y="24" width="84" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="52" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">HLS / DASH</text>
              <text x="626" y="70" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">4s chunks ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Adaptive streaming watch path: Player fetches manifest, pulls 4-second segments from nearby Edge CDN 95 percent of the time, and falls back to Origin Storage on misses">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 360 44 L 414 34" stroke="#7b2541" strokeWidth="2.4" fill="none" />
              <path d="M 360 76 L 414 86" stroke="#4f3285" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.55s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.2s" path="M 360 44 L 414 34" />
              </circle>

              {/* Viewer Player */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">ABR Player</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Reads .m3u8 index</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">1080p ↔ 720p ↔ 360p</text>

              {/* Edge CDN */}
              <rect x="210" y="22" width="150" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="285" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Edge CDN PoP</text>
              <text x="285" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">GET /seg-04.ts</text>
              <text x="285" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Local ISP Cache</text>

              {/* Edge Hit (95%+) */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.6" fontWeight="800" fill="#7b2541">CDN Edge Hit (95%+ · &lt; 20 ms ✓)</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Streams 4s chunk directly from city PoP</text>

              {/* Origin Fallback (5%) */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
              <text x="428" y="83" fontSize="10.2" fontWeight="800" fill="#4f3285">Origin Shield Miss (~5% · Cold tail)</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Pulls from Object Storage → caches at edge</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & BITRATE LADDER (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every YouTube-style interview with scope: Resumable Creator Uploads, Parallel Transcoding into a multi-resolution ladder, Smooth Adaptive Streaming (< 500 ms startup, zero re-buffering), and Global CDN (Content Delivery Network) scale.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 500M Hours/mo",
    state: "Massive Watch Scale",
    tone: "ok" as const,
    note: "Assume ~500 million hours watched per month (~16.7M hours/day, ~700K concurrent viewers on average, peaking at ~2M+ concurrent streams). Each 1080p viewer pulls ~5 Mbps (Megabits per second), making playback bandwidth the dominant bottleneck.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Upload vs Watch",
    state: "200:1+ Read-Heavy",
    tone: "ok" as const,
    note: "Creators upload ~2.5 million hours/month (~80K hours/day) while viewers watch 500 million hours/month — a 200:1+ read-to-write ratio! That is why we spend extra CPU (Central Processing Unit) once at upload to make reads ultra-cheap and cacheable.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Storage/Video",
    state: "3× Multi-Rendition",
    tone: "db" as const,
    note: "A 10-minute 1080p raw upload is ~600 MB (Megabytes). Encoding 5 renditions (360p, 480p, 720p, 1080p, 4K) + thumbnails adds ~2× more → ~1.8 GB (Gigabytes) per video. At 1M new videos/month, that is ~1.8 PB (Petabytes) of new Object Storage every month!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · CDN Egress",
    state: "Bandwidth = #1 Cost",
    tone: "cache" as const,
    note: "700K average concurrent streams × ~4 Mbps average bitrate ≈ 2.8 Tbps (Terabits per second) continuously — peaking over 8 Tbps! Serving that from a single origin is impossible; ISP-embedded CDN PoPs (Points of Presence) must absorb 95%+ of egress.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Bitrate Ladder",
    state: "360p → 4K Tiers",
    tone: "warn" as const,
    note: "Every video is encoded into a Bitrate Ladder: 360p (~0.8 Mbps for train/3G), 480p (~1.5 Mbps), 720p (~3 Mbps for 4G), 1080p (~5 Mbps for Wi-Fi), and 4K (~15 Mbps for TVs). Players climb up or drop down every 4-second chunk!",
    anchor: { x: 340, y: 254 },
  },
];

export function VideoSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 || idx === 2 ? "server" : idx === 3 ? "db" : idx === 4 ? "cache" : "warn";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second video platform math: 500M watch hours/month, 200:1+ watch-to-upload ratio, ~3× multi-rendition storage (~1.8 PB/month), multi-Tbps CDN (Content Delivery Network) egress, and the 360p–4K Bitrate Ladder.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing &amp; Bitrate Ladder Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Video streaming capacity sizing bars, storage math, CDN egress, and 360p to 4K bitrate ladder">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Resumable Upload", d: "Chunked upload for large 4K creator files" },
                    { t: "2. Async Transcode", d: "Encode 360p–4K + thumbnails in parallel" },
                    { t: "3. Adaptive Playback", d: "HLS / DASH 4s chunks + auto quality switch" },
                    { t: "4. Search & Resume", d: "Metadata, view counts & watch-position sync" },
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
                    { t: "Instant Startup", d: "< 500 ms Time-to-First-Frame from Edge CDN" },
                    { t: "Zero Re-Buffering", d: "Smooth ABR quality drops on weak 3G/4G" },
                    { t: "High Durability", d: "99.999999999% (11 nines) on Object Storage" },
                    { t: "Cost Efficiency", d: "95%+ CDN hit rate + modern codecs (AV1)" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 500M HOURS/MO */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Watch Volume: 500 Million Hours Watched Every Month</text>

                  <rect x="40" y="64" width="184" height="72" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="132" y="92" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#1e3568">500M hrs/mo</text>
                  <text x="132" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">~16.7M hours / day</text>

                  <text x="242" y="104" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">→</text>

                  <rect x="260" y="64" width="184" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="352" y="92" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#244019">~700K Avg</text>
                  <text x="352" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Concurrent viewers</text>

                  <text x="462" y="104" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">×3</text>

                  <rect x="480" y="64" width="160" height="72" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="560" y="92" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#6b4910">~2.1M Peak</text>
                  <text x="560" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#6b4910">Prime-time spikes</text>

                  <rect x="40" y="158" width="600" height="72" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />
                  <text x="58" y="182" fontSize="11" fontWeight="800" fill="#2a2622">Interview Rule of Thumb:</text>
                  <text x="58" y="202" fontSize="9.6" fontWeight="700" fill="#4f473f">• 500M hrs ÷ 720 hrs/month ≈ 700,000 people pressing Play at the exact same second.</text>
                  <text x="58" y="218" fontSize="9.6" fontWeight="700" fill="#244019">• Even at ~4 Mbps average quality, playback dwarfs metadata APIs by 10,000× in bytes!</text>
                </>
              )}

              {/* STEP 3: UPLOAD VS WATCH RATIO */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Traffic Asymmetry: 200+ Watch Hours for Every 1 Upload Hour</text>

                  {/* Upload bar */}
                  <text x="40" y="84" fontSize="11" fontWeight="800" fill="#1e3568">Uploads (Write)</text>
                  <rect x="190" y="66" width="440" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="190" y="66" width="28" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="228" y="84" fontSize="10.2" fontWeight="800" fill="#1e3568">~2.5M hours/mo uploaded (Async transcode OK)</text>

                  {/* Watch bar */}
                  <text x="40" y="136" fontSize="11" fontWeight="800" fill="#244019">Watches (Read)</text>
                  <rect x="190" y="118" width="440" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="410" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    500M hours/mo watched (200× higher than uploads!)
                  </text>

                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 200 132 L 620 132" />
                  </circle>

                  <rect x="40" y="172" width="290" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Write-Time Investment</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Spend CPU once to encode all resolutions</text>

                  <rect x="348" y="172" width="292" height="60" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="362" y="194" fontSize="10.6" fontWeight="800" fill="#7b2541">Read-Time Payoff</text>
                  <text x="362" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Serve static chunks from Edge CDN at 95%+ hit</text>
                </>
              )}

              {/* STEP 4: STORAGE PER VIDEO */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Storage Math: Multi-Resolution Encoding Multiplies Size ~3×</text>

                  <rect x="40" y="64" width="166" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="123" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">~600 MB Raw</text>
                  <text x="123" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">10-min 1080p master</text>

                  <text x="226" y="100" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="246" y="64" width="174" height="62" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="333" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">~3× Renditions</text>
                  <text x="333" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">360p..4K + thumbnails</text>

                  <text x="440" y="100" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="460" y="64" width="180" height="62" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="550" y="88" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#4f3285">~1.8 GB / Video</text>
                  <text x="550" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">~1.8 PB / mo @ 1M vids</text>

                  <text x="40" y="156" fontSize="10.4" fontWeight="800" fill="#2a2622">Object Storage Tiering (Hot vs Warm vs Cold Archive):</text>
                  {[
                    { name: "Hot SSD / CDN", sub: "Top 5% viral videos", fill: "#fde9ef", stroke: "#7b2541" },
                    { name: "Standard S3 / GCS", sub: "Active 90-day catalog", fill: "#f2eaf9", stroke: "#4f3285" },
                    { name: "Cold / Glacier Tier", sub: "Rare old videos (80% cheaper)", fill: "#dfebf9", stroke: "#1e3568" },
                  ].map((tier, ti) => (
                    <g key={tier.name}>
                      <rect x={40 + ti * 206} y="170" width="190" height="60" rx="12" fill={tier.fill} stroke={tier.stroke} strokeWidth="1.6" />
                      <text x={135 + ti * 206} y="195" textAnchor="middle" fontSize="10.8" fontWeight="800" fill={tier.stroke}>{tier.name}</text>
                      <text x={135 + ti * 206} y="214" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">{tier.sub}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 5: CDN EGRESS MATH */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">CDN Egress Math: 2.8 Tbps Avg → 8+ Tbps Peak Bandwidth</text>

                  <text x="40" y="84" fontSize="10.4" fontWeight="800" fill="#7b2541">Edge CDN (95%+)</text>
                  <rect x="176" y="68" width="464" height="26" rx="8" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="408" y="85" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7b2541">
                    ~2.66 Tbps served inside local ISP / Edge PoPs (&lt; 20 ms!)
                  </text>

                  <text x="40" y="128" fontSize="10.4" fontWeight="800" fill="#4f3285">Origin Pull (&lt; 5%)</text>
                  <rect x="176" y="112" width="464" height="26" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="112" width="62" height="26" rx="8" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="207" y="129" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">~5%</text>
                  <text x="252" y="129" fontSize="9.4" fontWeight="800" fill="#244019">← Protected by Regional Origin Shield!</text>

                  <rect x="40" y="160" width="290" height="70" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="182" fontSize="10.6" fontWeight="800" fill="#7b2541">Why Egress Dominates Bill</text>
                  <text x="56" y="200" fontSize="9.2" fontWeight="700" fill="#4f473f">700K streams × 4 Mbps = 2.8 Tbps</text>
                  <text x="56" y="216" fontSize="9.2" fontWeight="700" fill="#7b2541">≈ ~900 PB of video bytes shipped/mo!</text>

                  <rect x="350" y="160" width="290" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="182" fontSize="10.6" fontWeight="800" fill="#244019">How YouTube / Netflix Save</text>
                  <text x="366" y="200" fontSize="9.2" fontWeight="700" fill="#4f473f">Place cache boxes inside local ISPs</text>
                  <text x="366" y="216" fontSize="9.2" fontWeight="700" fill="#244019">+ AV1 codec cuts bitrate 30% ✓</text>
                </>
              )}

              {/* STEP 6: BITRATE LADDER */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="42" fontSize="12.2" fontWeight="800" fill="#6b4910">Adaptive Bitrate (ABR) Ladder: 5 Tiers for Every Network</text>

                  {[
                    { res: "360p (Low)", mbps: "0.8 Mbps", w: 68, fill: "#fce0dc", stroke: "#a8402f", tag: "Train / weak 3G · Never stalls" },
                    { res: "480p (SD)", mbps: "1.5 Mbps", w: 120, fill: "#fff3d6", stroke: "#b7852b", tag: "Mobile data saver" },
                    { res: "720p (HD)", mbps: "3.0 Mbps", w: 205, fill: "#dfebf9", stroke: "#1e3568", tag: "Busy 4G · Crisp phone video" },
                    { res: "1080p (FHD)", mbps: "5.0 Mbps", w: 300, fill: "#e2f2d7", stroke: "#244019", tag: "Home Wi-Fi · Default sweet spot ✓" },
                    { res: "4K (UHD)", mbps: "15.0 Mbps", w: 410, fill: "#f2eaf9", stroke: "#4f3285", tag: "Living-room TV · Fiber" },
                  ].map((bar, bi) => {
                    const y = 56 + bi * 37;
                    return (
                      <g key={bar.res}>
                        <text x="40" y={y + 18} fontSize="10" fontWeight="800" fill="#2a2622">{bar.res}</text>
                        <rect x="132" y={y + 3} width={bar.w} height="22" rx="7" fill={bar.fill} stroke={bar.stroke} strokeWidth={bi === 3 ? "2" : "1.4"} />
                        <text x="142" y={y + 18} fontSize="9.2" fontWeight="800" fill={bar.stroke}>{bar.mbps}</text>
                        <text x={142 + bar.w + 8} y={y + 18} fontSize="8.8" fontWeight="700" fill="#4f473f">{bar.tag}</text>
                      </g>
                    );
                  })}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and bitrate ladder steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Upload</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Watch / 1080p</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />3× Storage</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />CDN Egress</span>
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
    pill: "1 · Single MP4",
    state: "Buffers & Melts",
    tone: "bad" as const,
    statusChip: "Stalled ⚠",
    note: "Naive MVP: Creator uploads one giant 600 MB MP4 to an App Server and viewers download the whole file from one disk. Slow phones stall immediately, seeking breaks, and one viral video melts the origin server.",
    anchor: { x: 80, y: 62 },
  },
  {
    pill: "2 · Resumable",
    state: "Pre-Signed Chunks",
    tone: "info" as const,
    statusChip: "Upload OK ✓",
    note: "Fix uploads first: App Server issues a pre-signed URL (Uniform Resource Locator) so the creator uploads 5 MB chunks straight to Object Storage (S3/GCS). If Wi-Fi drops at 72%, the client resumes from chunk 73!",
    anchor: { x: 260, y: 62 },
  },
  {
    pill: "3 · Transcode DAG",
    state: "Parallel Workers",
    tone: "warn" as const,
    statusChip: "360p..4K ✓",
    note: "Object Storage triggers a DAG (Directed Acyclic Graph) pipeline: Splitter cuts the raw video into GOP (Group of Pictures) chunks, and a fleet of FFmpeg workers transcodes 360p, 480p, 720p, 1080p, and 4K in parallel — finishing 10× faster.",
    anchor: { x: 530, y: 18 },
  },
  {
    pill: "4 · HLS Segments",
    state: "4s Chunks + Index",
    tone: "db" as const,
    statusChip: ".m3u8 Ready",
    note: "Packager wraps encoded chunks into 4-second HLS (HTTP Live Streaming) or DASH (Dynamic Adaptive Streaming over HTTP) files (.ts/.m4s) plus a tiny master manifest (.m3u8/.mpd) listing every resolution URL.",
    anchor: { x: 530, y: 98 },
  },
  {
    pill: "5 · Edge CDN",
    state: "95%+ PoP Cache",
    tone: "ok" as const,
    statusChip: "< 20 ms ✓",
    note: "Push or pull 4-second segments onto global Edge CDN (Content Delivery Network) PoPs (Points of Presence) with a Regional Origin Shield behind them. 95%+ of viewer playback never touches your origin cloud!",
    anchor: { x: 530, y: 252 },
  },
  {
    pill: "6 · Analytics",
    state: "Async Heartbeats",
    tone: "cache" as const,
    statusChip: "QoE + Views",
    note: "Every 10–30 seconds, the player sends lightweight async heartbeat beacons to Kafka for resume-where-you-left-off timestamps, deduplicated view counts, and QoE (Quality of Experience) re-buffer alerts.",
    anchor: { x: 260, y: 204 },
  },
];

export function VideoArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
  const hasResumable = idx >= 1;
  const hasDag = idx >= 2;
  const hasHls = idx >= 3;
  const hasCdn = idx >= 4;
  const hasAnalytics = idx >= 5;

  const badgeTone =
    idx === 0 ? "bad" : idx === 1 ? "client" : idx === 2 ? "warn" : idx === 3 ? "db" : idx === 4 ? "server" : "cache";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve from a stalled single-MP4 server into YouTube&apos;s production architecture: Resumable Pre-Signed Uploads → Parallel Transcode DAG → 4-Second HLS/DASH Segments → Global Edge CDN → Async Watch Analytics.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Video Streaming Architecture Evolution</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Video streaming architecture diagram evolving from naive single MP4 to resumable uploads, parallel transcode DAG, HLS segments, Edge CDN, and watch analytics">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE nodes */}
              <path d="M 142 132 L 194 132" stroke={isNaive ? "#a8402f" : "#1e3568"} strokeWidth="2.3" fill="none" />
              <path d="M 326 106 L 368 106 L 368 51 L 404 51" stroke={hasDag ? "#b7852b" : "#d6cfc4"} strokeWidth={hasDag ? "2.3" : "1.5"} fill="none" />
              <path d="M 326 132 L 404 132" stroke={hasHls ? "#4f3285" : "#d6cfc4"} strokeWidth={hasHls ? "2.3" : "1.5"} fill="none" />
              <path d="M 326 158 L 368 158 L 368 214 L 404 214" stroke={hasCdn ? "#244019" : "#d6cfc4"} strokeWidth={hasCdn ? "2.3" : "1.5"} fill="none" />

              {/* Animated packets */}
              <circle r="4.2" fill={isNaive ? "#a8402f" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.5s" repeatCount="indefinite" path="M 142 132 L 194 132" />
              </circle>
              {hasDag && (
                <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 326 106 L 368 106 L 368 51 L 404 51" />
                </circle>
              )}
              {hasHls && (
                <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {hasCdn && (
                <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.4s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Creator / Viewer Client */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={isNaive ? "#fce0dc" : hasAnalytics ? "#fde9ef" : "#dfebf9"}
                stroke={isNaive ? "#a8402f" : "#2a2622"}
                strokeWidth="1.9"
              />
              <image href="/icons/video/play-reel.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={isNaive ? "#7c271b" : "#1e3568"}>
                {isNaive ? "Single MP4" : "Creator / Viewer"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke={isNaive ? "#a8402f" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={isNaive ? "#a8402f" : "#4f473f"}>
                {isNaive ? "600 MB Stall" : hasAnalytics ? "Play + Beacons" : "5 MB Chunks"}
              </text>

              {/* Center: Upload API / Object Storage */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/object-bucket.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                {hasResumable ? "Object Storage" : "Single Server"}
              </text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill={isNaive ? "#fce0dc" : "#e2f2d7"} stroke={isNaive ? "#a8402f" : "#244019"} strokeWidth="1.3" />
              <text x="260" y="179" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={isNaive ? "#a8402f" : "#244019"}>
                {step.statusChip}
              </text>

              {/* Top-Right: Parallel Transcode DAG */}
              <g opacity={hasDag ? 1 : 0.36}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#6b4910">
                  Chunk Transcode DAG (Workers)
                </text>
                <text x="420" y="60" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  Split GOPs → Parallel 360p · 720p · 1080p · 4K
                </text>
              </g>

              {/* Middle-Right: HLS / DASH Packager */}
              <g opacity={hasHls ? 1 : 0.36}>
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
                  HLS / DASH Segments + Manifest
                </text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  4-sec .ts / .m4s chunks + master.m3u8 index
                </text>
              </g>

              {/* Bottom-Right: Edge CDN + Analytics */}
              <g opacity={hasCdn ? 1 : 0.36}>
                <rect
                  x="404"
                  y="178"
                  width="258"
                  height="74"
                  rx="14"
                  fill={hasAnalytics ? "#fde9ef" : "#e2f2d7"}
                  stroke={hasAnalytics ? "#7b2541" : "#244019"}
                  strokeWidth={idx >= 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="201" fontSize="11.4" fontWeight="800" fill={hasAnalytics ? "#7b2541" : "#244019"}>
                  {hasAnalytics ? "Edge CDN + Async Analytics (Kafka)" : "Global Edge CDN + Origin Shield"}
                </text>
                <text x="420" y="220" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  {hasAnalytics
                    ? "95%+ PoP hits + 30s heartbeats (views & QoE)"
                    : "ISP PoPs serve 95%+ of chunks in < 20 ms ✓"}
                </text>
                <text x="420" y="238" fontSize="8.8" fontWeight="800" fill={hasAnalytics ? "#7b2541" : "#244019"}>
                  {hasAnalytics ? "Resume timestamp synced across devices ✓" : "Shield collapses misses to 1 origin pull"}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Resumable Upload</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Transcode DAG</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />HLS / DASH</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Edge CDN (95%+)</span>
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
 * 4. STEP 6 — 4 KEY VIDEO DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · 4K vs 360p Ladder",
    state: "Storage vs UX",
    tone: "info" as const,
    title: "1/4 · 4K vs 360p Ladder",
    sub: "How many rungs should we encode?",
    points: [
      "More rungs = smoother ABR steps & less waste",
      "Too many rungs = explodes storage & splits CDN cache",
      "Pro tip: Per-title encoding skips 4K on talking heads",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "A 5–6 rung ladder (360p, 480p, 720p, 1080p, 4K) balances smooth switching against storage and CDN cache fragmentation. Netflix and YouTube also use per-title encoding: a simple slide deck needs far fewer bits than an action movie!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Push vs Pull CDN",
    state: "Hot vs Long-Tail",
    tone: "ok" as const,
    title: "2/4 · Push vs Pull CDN",
    sub: "Pre-place viral hits vs fetch on demand",
    points: [
      "Pull CDN: edge fetches on first play — best for long tail",
      "Push CDN: pre-load big launches onto ISP boxes overnight",
      "Hybrid wins: Push top 1% viral, Pull the other 99%",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Most videos are rarely watched, so a Pull CDN (Content Delivery Network) caches chunks lazily on first request. For huge premieres or top creators, Push CDN pre-loads chunks during off-peak night hours to avoid origin storms.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Pre-warm Hot Videos",
    state: "Stop Viral Storms",
    tone: "warn" as const,
    title: "3/4 · Pre-warm Hot Videos",
    sub: "Protect origin when a creator drops",
    points: [
      "Pre-warm first 30 seconds on top regional PoPs",
      "Origin Shield collapses 10K misses into 1 S3 pull",
      "Publish lower resolutions first (360p/720p live fast!)",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "When a creator with 50M subscribers publishes a video, millions click in the first minute. Pre-warming the first 30 seconds at edge PoPs and using a Regional Origin Shield prevents a thundering herd from crushing Object Storage.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Codec Savings",
    state: "CPU vs Egress Bill",
    tone: "db" as const,
    title: "4/4 · Codec Savings (H.264 vs AV1)",
    sub: "Pay compute once, save egress forever",
    points: [
      "H.264: plays everywhere, cheap to encode, larger files",
      "AV1 / VP9: ~30% smaller files → massive egress savings",
      "Rule: Encode H.264 for all; add AV1 only for hot videos",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "AV1 and H.265/HEVC shrink video size by ~30–40% compared to H.264, saving millions in CDN egress — but cost 5–10× more CPU to encode. Smart platforms encode every upload in H.264 immediately, and only run AV1 once a video crosses a view threshold!",
    anchor: { x: 505, y: 256 },
  },
];

export function VideoTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 follow-up trade-offs interviewers probe on video streaming: Bitrate Ladder sizing, Push vs Pull CDN (Content Delivery Network), Pre-warming Viral Videos, and H.264 vs AV1 Codec Savings.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Video Streaming Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Video trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing 4K vs 360p Ladder, Push vs Pull CDN, Pre-warm Hot Videos, and Codec Savings">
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
 * 5. STEP 7 — CHOOSE THE RIGHT VIDEO STREAMING PROFILE (moments: 4)
 * ========================================================================== */

const VIDEO_CHOOSE_CASES = [
  {
    id: "vod",
    title: "1 · On-Demand YouTube",
    signal: "Millions of creator videos watched anytime at 360p–4K",
    winner: "vod" as const,
    winnerTone: "server" as const,
    winnerLabel: "HLS/DASH + Pull CDN",
    winnerTools: "DAG Transcode · 4s Chunks · Pull CDN",
    why: "Pre-transcoding once via a parallel DAG into 4-second HLS/DASH chunks lets a Pull CDN (Content Delivery Network) serve 95%+ of long-tail and viral views with zero origin CPU.",
    switchLater: "Add Push CDN pre-warming and AV1 encoding only for videos crossing your hot-view threshold.",
    vodNote: "Winner! Pre-encode once → cache globally",
    liveNote: "Overkill: no sub-second live ingest needed",
    drmNote: "Avoid DRM overhead for public free videos",
  },
  {
    id: "live",
    title: "2 · Live Sports",
    signal: "Real-time stadium broadcast — spoilers ruin a 30-second lag",
    winner: "live" as const,
    winnerTone: "warn" as const,
    winnerLabel: "LL-HLS / SRT Ingest",
    winnerTools: "RTMP/SRT · Real-Time GPU · LL-HLS",
    why: "Live sports cannot wait for full-file transcoding. Ingest via RTMP/SRT (Secure Reliable Transport), encode on live GPUs in real time, and ship 1-second partial chunks with Low-Latency HLS (2–4s delay).",
    switchLater: "Drop to WebRTC (Web Real-Time Communication) if you need under-500 ms latency for live auctions or co-watching.",
    vodNote: "Too slow: 4–6s segments add 20–30s lag!",
    liveNote: "Winner! 2–4s latency + live edge fan-out",
    drmNote: "Layer watermarking if broadcasting paid rights",
  },
  {
    id: "reels",
    title: "3 · Short Reels Feed",
    signal: "Instant vertical swipe — zero tolerance for a 1-second spinner",
    winner: "vod" as const,
    winnerTone: "client" as const,
    winnerLabel: "Pre-Fetch + Edge Warm",
    winnerTools: "2s Chunks · Next-2 Pre-Fetch · Edge",
    why: "Short-form feeds pre-fetch the first 2-second chunk of the next 2–3 videos in the swipe queue while you watch the current clip, so swiping feels as instant as flipping a local photo.",
    switchLater: "Cap pre-fetch to 720p on cellular data so users do not burn mobile gigabytes on skipped clips.",
    vodNote: "Winner! 2s chunks + next-clip pre-fetch",
    liveNote: "Not live — pre-encoded clips are cheaper",
    drmNote: "Skip heavy DRM handshakes that slow swipes",
  },
  {
    id: "course",
    title: "4 · Private Course Video",
    signal: "Paid lessons & company training — must block unauthorized sharing",
    winner: "drm" as const,
    winnerTone: "db" as const,
    winnerLabel: "Signed URLs + DRM",
    winnerTools: "Short-TTL Signed Cookies · AES-128 / DRM",
    why: "Issue short-lived signed CDN URLs/cookies tied to the logged-in user and encrypt chunks with AES-128 or Widevine/FairPlay DRM (Digital Rights Management) so leaked links expire in minutes.",
    switchLater: "Add dynamic user-ID watermarking for high-value enterprise or cinema releases.",
    vodNote: "Public CDN links can be scraped & shared",
    liveNote: "Only needed for live cohort workshops",
    drmNote: "Winner! Signed cookies + encrypted chunks",
  },
] as const;

export function VideoChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), VIDEO_CHOOSE_CASES.length - 1);
  const c = VIDEO_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "vod",
      label: "Pre-Transcoded HLS/DASH + Pull CDN",
      icon: "/icons/video/play-reel.jpg",
      y: 18,
      note: c.vodNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "vod",
    },
    {
      key: "live",
      label: "Live RTMP/SRT + Real-Time LL-HLS",
      icon: "/icons/video/adaptive-bars.jpg",
      y: 74,
      note: c.liveNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "live",
    },
    {
      key: "drm",
      label: "Signed CDN Cookies + AES-128 / DRM",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.drmNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "drm",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world video products — On-Demand YouTube, Live Sports, Short Reels Feed, and Private Course Video — to the winning delivery and security pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {VIDEO_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning video streaming architecture comparison for ${c.title}`}>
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
 * 6. STEP 8 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Video Platform Hub: Start with sizing (500M watch hours/month, 200:1+ watch-to-upload ratio, ~3× multi-rendition storage, multi-Tbps CDN egress), then walk the 3 branches — Resumable Upload & Transcode DAG, Adaptive HLS/DASH Streaming via Edge CDN, and Viral Scale & Storage Cost controls.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Zero Buffering",
    say: "Point at Branch 2 (Adaptive Stream & CDN): Instead of one giant MP4, we slice videos into 4-second HLS/DASH chunks across a 360p–4K Bitrate Ladder and cache them on local ISP Edge CDN PoPs. The player's ABR (Adaptive Bitrate) algorithm drops from 1080p to 720p or 360p on the very next chunk when signal dips!",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q2 · Upload Crash",
    say: "Point at Branch 1 (Upload & Transcode DAG): Never stream a 5 GB upload through your App Server. Issue a pre-signed URL to Object Storage and upload in 5 MB resumable chunks with ETags. If Wi-Fi drops at 72%, the client asks which chunks landed and resumes cleanly from chunk 73.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q3 · Viral Video",
    say: "Point above Branch 2 wire: When a viral drop hits millions of clicks in seconds, we pre-warm the first 30 seconds on top regional CDN PoPs, place a Regional Origin Shield in front of Object Storage to collapse duplicate misses into 1 origin pull, and publish 360p/720p first while 4K finishes.",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q4 · Storage Cost",
    say: "Point at Branch 3 (Viral Scale & Cost): Fight petabyte storage and egress bills three ways: encode H.264 for every upload, run expensive AV1 encoding (~30% smaller egress) only for hot videos, apply per-title bitrates, and auto-tier rarely watched cold videos into cheap Archive/Glacier storage.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you guarantee zero buffering on unstable mobile networks?",
    a: "Slice into 4-second HLS/DASH chunks across a 360p–4K ladder, serve 95%+ from Edge CDN PoPs, and let client ABR step quality down smoothly.",
  },
  {
    tab: 2,
    q: "Q2 · What if a creator's Wi-Fi drops halfway through a 5 GB upload?",
    a: "Use pre-signed Object Storage multipart uploads in 5 MB chunks — on reconnect, the client skips uploaded chunks and resumes right where it stopped.",
  },
  {
    tab: 3,
    q: "Q3 · How do you survive a viral video getting 5 million clicks in 1 minute?",
    a: "Pre-warm the first 30 seconds on top CDN PoPs, collapse cache misses with a Regional Origin Shield, and serve immutable chunks straight from ISP caches.",
  },
  {
    tab: 4,
    q: "Q4 · How do you control petabyte storage & Tbps bandwidth costs?",
    a: "Encode H.264 for all, trigger AV1 (~30% less egress) only for popular videos, use per-title ladders, and move cold tail videos to Glacier archive tier.",
  },
] as const;

const PITCH_30S =
  "A YouTube-scale Video Streaming Platform is heavily read-dominated: roughly 500 million watch hours per month with a 200:1+ watch-to-upload ratio, ~1.8 PB (Petabytes) of new multi-rendition storage monthly, and multi-terabit CDN (Content Delivery Network) egress. On the upload path, creators send 5 MB resumable chunks via pre-signed URLs directly to Object Storage; a parallel Transcode DAG (Directed Acyclic Graph) splits GOP chunks and encodes a 360p–4K bitrate ladder into 4-second HLS (HTTP Live Streaming) and DASH segments. On the watch path, global ISP-embedded Edge CDN PoPs serve 95%+ of chunks in under 20 ms while the client's ABR (Adaptive Bitrate) player switches quality smoothly with zero buffering. Finally, Regional Origin Shields absorb viral spikes, async Kafka heartbeats track views and resume position, and hot-only AV1 encoding plus cold-tier archiving keep storage and bandwidth costs under control.";

const MEMORY_PILLS = [
  "500M Watch Hrs/mo · 200:1+ Read-Heavy",
  "Resumable 5 MB Pre-Signed Chunks",
  "Parallel Transcode DAG (360p → 4K)",
  "4s HLS/DASH Chunks + Client ABR",
  "95%+ Edge CDN PoPs + Origin Shield",
  "Hot-Only AV1 + Cold Storage Tiering",
];

export function VideoInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showUpload = idx === 0 || idx === 2;
  const showStream = idx === 0 || idx === 1 || idx === 3;
  const showCost = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Video Streaming whiteboard: connect the core platform to Resumable Upload &amp; Transcode DAG, Adaptive HLS/DASH Streaming via Edge CDN, and Viral Scale &amp; Cost Controls.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Video Platform hub to Upload and Transcode DAG, Adaptive Stream and CDN, and Viral Scale and Storage Cost">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Video Platform Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/video/play-reel.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Video Platform</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">500M hrs · 200:1 R/W</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showUpload ? "#b7852b" : "#d6cfc4"} strokeWidth={showUpload ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showStream ? "#244019" : "#d6cfc4"} strokeWidth={showStream ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showCost ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showCost ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showUpload && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showStream && idx !== 3 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showCost && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Viral Video badge on Branch 2 wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 3 && (
            <g>
              <rect x="196" y="120" width="140" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                Origin Shield + Pre-warm
              </text>
            </g>
          )}

          {/* Branch 1: Upload & Transcode DAG */}
          <g opacity={showUpload ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/video/play-reel.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Upload &amp; Transcode DAG</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">5 MB Resumable + Parallel 360p–4K</text>
          </g>

          {/* Branch 2: Adaptive Stream & CDN */}
          <g opacity={showStream ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 1 || idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 1 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/video/adaptive-bars.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Adaptive Stream &amp; CDN</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">4s HLS/DASH · ABR · 95%+ Edge PoPs</text>
          </g>

          {/* Branch 3: Viral Scale & Cost */}
          <g opacity={showCost ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/object-bucket.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Viral Scale &amp; Cost</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Hot-Only AV1 · Cold Tier · Kafka QoE</text>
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
          <span>State 500M watch hrs/mo, 200:1+ R/W ratio, 3× multi-rendition storage, and Tbps CDN egress.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Upload &amp; Watch</small>
          <span>Resumable pre-signed chunks + parallel Transcode DAG for writes; 4s HLS/DASH + Edge CDN for reads.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Scale &amp; Cost</small>
          <span>Use Origin Shields for viral drops, hot-only AV1 for egress savings, and cold tiering for old videos.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Because watching outnumbers uploads 200:1+, I decouple resumable pre-signed uploads and parallel DAG transcoding from playback, slice every video into 4-second HLS/DASH chunks across a 360p–4K ladder, and serve 95%+ of traffic from ISP Edge CDN PoPs protected by an Origin Shield.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will store one 4K MP4 file in the database or app server disk and transcode it on the fly whenever a user with slow mobile data clicks play.&rdquo;
        </div>
      </div>
    </div>
  );
}
