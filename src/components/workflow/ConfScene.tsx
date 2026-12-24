"use client";

/*
 * Bespoke white-stage visual scenes for Design Video Conferencing (Zoom):
 *   0. ConfIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Join Room, Live Tiles, Smooth Audio (zero jargon)
 *   1. ConfPillarsScene   (Step 2, moments: 2) — Live Media Relay (SFU) vs Call Setup & Signals (WebRTC) + At a glance + animated SVG
 *   2. ConfSizingScene    (Step 3, moments: 6) — Scope, Mesh vs SFU Math, Upload Bandwidth, Latency < 150 ms, Packet Loss, Simulcast Layers
 *   3. ConfArchScene      (Step 4, moments: 6) — P2P Mesh, Signaling Server, STUN/TURN NAT, SFU Media Router, Simulcast Layers, Recording Pipeline
 *   4. ConfTradeoffsScene (Step 5, moments: 4) — 2×2 Next-synced spotlight: Mesh vs SFU vs MCU, UDP vs TCP, Audio Priority, Region Edge
 *   5. ConfChooseScene    (Step 6, moments: 4) — 1:1 Call, 20-Person Team, 500-Person Town Hall, Recorded Webinar
 *   6. ConfInterviewScene (Step 7, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./ConfScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS VIDEO CONFERENCING? (4-Step Interactive Live Call Grid, ZERO JARGON)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Join Room", "3 · Live Tiles", "4 · Smooth Audio"] as const;

type CallParticipant = {
  id: "you" | "maya" | "leo" | "sam";
  name: string;
  city: string;
  tone: "lilac" | "blue" | "mint" | "cream";
  shirt: string;
  hair: string;
  skin: string;
  hairStyle: "short" | "bob" | "curly" | "parted";
};

const CALL_PARTICIPANTS: readonly CallParticipant[] = [
  { id: "you", name: "You", city: "Seattle", tone: "lilac", shirt: "#7255ad", hair: "#2a2622", skin: "#f6d4b7", hairStyle: "parted" },
  { id: "maya", name: "Maya", city: "London", tone: "blue", shirt: "#2f5a9e", hair: "#472919", skin: "#e6b68f", hairStyle: "bob" },
  { id: "leo", name: "Leo", city: "Austin", tone: "mint", shirt: "#386b3d", hair: "#2a2622", skin: "#f2cba9", hairStyle: "curly" },
  { id: "sam", name: "Sam", city: "Tokyo", tone: "cream", shirt: "#b37424", hair: "#3d2618", skin: "#d99f77", hairStyle: "short" },
] as const;

function CallerAvatar({
  person,
  speaking,
  frozen,
  softVideo,
  camOff,
}: {
  person: CallParticipant;
  speaking: boolean;
  frozen: boolean;
  softVideo: boolean;
  camOff: boolean;
}) {
  if (camOff) {
    return (
      <svg className={s.avatarSvg} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#fff" stroke="#2a2622" strokeWidth="1.8" strokeDasharray="3 3" />
        <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="800" fill="#5b534a">
          {person.name.slice(0, 2).toUpperCase()}
        </text>
      </svg>
    );
  }

  return (
    <svg
      className={s.avatarSvg}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={{ opacity: frozen ? 0.62 : softVideo ? 0.85 : 1 }}
    >
      {/* Subtle speaking pulse ring */}
      {speaking && !frozen && (
        <circle cx="32" cy="32" r="26" fill="none" stroke="#244019" strokeWidth="1.6" opacity="0.45">
          <animate attributeName="r" values="24;30;24" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0.08;0.6" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}

      {/* Soft portrait circle */}
      <circle cx="32" cy="32" r="24" fill="#ffffff" stroke="#2a2622" strokeWidth="1.6" />

      {/* Shoulders / shirt */}
      <path
        d="M 14 52 C 16 42 23 39 32 39 C 41 39 48 42 50 52 Z"
        fill={person.shirt}
        stroke="#2a2622"
        strokeWidth="1.4"
      />

      {/* Back hair for bob */}
      {person.hairStyle === "bob" && (
        <path
          d="M 18 28 C 18 16 46 16 46 28 L 47 38 C 44 40 20 40 17 38 Z"
          fill={person.hair}
          stroke="#2a2622"
          strokeWidth="1.3"
        />
      )}

      {/* Head */}
      <circle cx="32" cy="27" r="11.5" fill={person.skin} stroke="#2a2622" strokeWidth="1.4" />

      {/* Front hair */}
      {person.hairStyle === "bob" && (
        <path d="M 20 25 C 22 15 42 15 44 25 C 39 21 26 21 20 25 Z" fill={person.hair} />
      )}
      {person.hairStyle === "parted" && (
        <path d="M 20.5 25 C 21 15 43 15 43.5 25 C 38 19 28 22 20.5 25 Z" fill={person.hair} />
      )}
      {person.hairStyle === "curly" && (
        <path
          d="M 20 24 C 19 16 26 14 32 15 C 38 14 45 16 44 24 C 41 21 37 20 32 21 C 27 20 23 21 20 24 Z"
          fill={person.hair}
        />
      )}
      {person.hairStyle === "short" && (
        <path d="M 21 23 C 22 15 42 15 43 23 C 38 19 26 19 21 23 Z" fill={person.hair} />
      )}

      {/* Eyes */}
      <circle cx="28" cy="27.5" r="1.4" fill="#2a2622" />
      <circle cx="36" cy="27.5" r="1.4" fill="#2a2622" />

      {/* Mouth: frozen grimace, animated talking oval, or warm smile */}
      {frozen ? (
        <path d="M 28.5 33 L 35.5 33" stroke="#a8402f" strokeWidth="1.6" strokeLinecap="round" />
      ) : speaking ? (
        <ellipse cx="32" cy="32.8" rx="3.2" ry="2.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1">
          <animate attributeName="ry" values="1.2;2.9;1.4;2.5;1.2" dur="0.7s" repeatCount="indefinite" />
        </ellipse>
      ) : (
        <path d="M 28.5 32.2 Q 32 35.2 35.5 32.2" fill="none" stroke="#2a2622" strokeWidth="1.4" strokeLinecap="round" />
      )}

      {/* Frozen buffering spinner badge */}
      {frozen && (
        <g transform="translate(47, 17)">
          <circle r="7.5" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
          <path d="M 0 -3.5 A 3.5 3.5 0 1 1 -3.2 1.5" fill="none" stroke="#a8402f" strokeWidth="1.6" strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.4s" repeatCount="indefinite" />
          </path>
        </g>
      )}
    </svg>
  );
}

function SoundWaveBars({ active, bad }: { active: boolean; bad?: boolean }) {
  const fill = bad ? "#a8402f" : active ? "#244019" : "#9c9388";
  return (
    <svg className={s.waveSvg} viewBox="0 0 18 14" aria-hidden="true">
      <rect x="1" y="5" width="2.6" height="4" rx="1.3" fill={fill}>
        {active && !bad && <animate attributeName="height" values="3;10;4;9;3" dur="0.75s" repeatCount="indefinite" />}
        {active && !bad && <animate attributeName="y" values="5.5;2;5;2.5;5.5" dur="0.75s" repeatCount="indefinite" />}
      </rect>
      <rect x="5.5" y="3" width="2.6" height="8" rx="1.3" fill={fill}>
        {active && !bad && <animate attributeName="height" values="5;12;3;11;5" dur="0.62s" repeatCount="indefinite" />}
        {active && !bad && <animate attributeName="y" values="4.5;1;5.5;1.5;4.5" dur="0.62s" repeatCount="indefinite" />}
      </rect>
      <rect x="10" y="4" width="2.6" height="6" rx="1.3" fill={fill}>
        {active && !bad && <animate attributeName="height" values="4;11;5;8;4" dur="0.82s" repeatCount="indefinite" />}
        {active && !bad && <animate attributeName="y" values="5;1.5;4.5;3;5" dur="0.82s" repeatCount="indefinite" />}
      </rect>
      <rect x="14.5" y="5.5" width="2.6" height="3" rx="1.3" fill={fill}>
        {active && !bad && <animate attributeName="height" values="3;8;3;7;3" dur="0.7s" repeatCount="indefinite" />}
        {active && !bad && <animate attributeName="y" values="5.5;3;5.5;3.5;5.5" dur="0.7s" repeatCount="indefinite" />}
      </rect>
    </svg>
  );
}

export function ConfIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [wifiOverride, setWifiOverride] = useState<{ at: number; weak: boolean } | null>(null);

  const isPain = step === 0;
  const isJoining = step === 1;
  const isLive = step >= 2;
  const isWeakWifi = wifiOverride && wifiOverride.at === step ? wifiOverride.weak : step === 3;
  const focusFriends = step === 2 || step === 3;

  const activeSpeakerId: CallParticipant["id"] = "maya";

  const toggleWeakWifi = () => {
    const nextWeak = !isWeakWifi;
    setWifiOverride({ at: step, weak: nextWeak });
    if (nextWeak && step < 3) onPick?.(3);
  };

  const videoPct = isPain ? 18 : isJoining ? 60 : isWeakWifi ? 54 : 100;
  const voicePct = isPain ? 22 : isJoining ? 72 : 100;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          Experience a <b>50-person team huddle</b> live! Watch laggy, frozen direct video turn into <b>4 crisp HD tiles</b> through a central relay — and try muting, sharing slides, or dipping Wi-Fi to see voice stay crystal clear.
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

        <div className={s.callDemoGrid}>
          {/* LEFT: YOUR LAPTOP — Live Video Call Grid + Interactive Call Bar */}
          <div
            className={s.laptopCallFrame}
            data-focus={!focusFriends}
            data-pain={isPain}
            data-point-now={!focusFriends ? "" : undefined}
            data-point-under={!focusFriends ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step)}
          >
            {/* Authentic Video Call Header (no generic browser bar) */}
            <div className={s.callTopHeader}>
              <div className={s.callRoomInfo}>
                <span className={s.liveDot} data-state={isPain ? "bad" : isJoining ? "warn" : "ok"} aria-hidden="true" />
                <span className={s.callRoomName}>Your Laptop · Team Huddle (50)</span>
              </div>
              <span
                className={s.callStatusPill}
                data-tone={isPain ? "bad" : isJoining ? "warn" : isWeakWifi ? "warn" : "ok"}
              >
                {isPain ? "⚠ Frozen · 1.4s lag" : isJoining ? "Green Room · < 2s" : isWeakWifi ? "Weak Wi-Fi · Audio 1st" : "HD Live · < 150 ms"}
              </span>
            </div>

            <div className={s.callStageBody}>
              {/* Optional Screen Share Strip */}
              {sharingScreen && isLive && (
                <div className={s.shareBanner}>
                  <span>🖥 Presenting: <b>Q3-Launch-Slides.pdf</b></span>
                  <button
                    type="button"
                    className={s.stopShareBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSharingScreen(false);
                    }}
                  >
                    Stop
                  </button>
                </div>
              )}

              {/* 2×2 Pastel Live Video Call Grid: You, Maya, Leo, Sam */}
              <div className={s.callTileGrid}>
                {CALL_PARTICIPANTS.map((p) => {
                  const isYou = p.id === "you";
                  const isSpeaker = p.id === activeSpeakerId && isLive;
                  const tileCamOff = isYou && camOff;
                  const tileMuted = isYou && micMuted;
                  const tileFrozen = isPain;
                  const tileSoft = isLive && isWeakWifi;

                  return (
                    <div
                      key={p.id}
                      className={s.callTile}
                      data-tone={p.tone}
                      data-speaking={isSpeaker && !tileFrozen}
                      data-frozen={tileFrozen}
                      data-soft={tileSoft}
                    >
                      <div className={s.callTileTop}>
                        <span className={s.callTileBadge} data-tone={tileFrozen ? "bad" : isSpeaker ? "ok" : tileSoft ? "warn" : "info"}>
                          {tileFrozen
                            ? "Frozen"
                            : isJoining
                              ? isYou
                                ? "Preview"
                                : "Waiting"
                              : isSpeaker
                                ? "Speaking"
                                : tileSoft
                                  ? "Soft video"
                                  : "HD Live"}
                        </span>
                        {isYou && handRaised && <span className={s.handChip}>✋ Hand</span>}
                        {!isYou && isSpeaker && <SoundWaveBars active={!tileFrozen} bad={tileFrozen} />}
                      </div>

                      <div className={s.avatarCenter}>
                        <CallerAvatar
                          person={p}
                          speaking={isSpeaker || (isYou && !tileMuted && isJoining)}
                          frozen={tileFrozen}
                          softVideo={tileSoft}
                          camOff={tileCamOff}
                        />
                      </div>

                      <div className={s.callTileFooter}>
                        <span className={s.callerName}>
                          {p.name}
                          <small>{p.city}</small>
                        </span>
                        <span className={s.tileMicState} data-muted={tileMuted || tileFrozen}>
                          {tileFrozen ? "Choppy" : tileMuted ? "Muted" : isSpeaker ? "Crisp" : "Clear"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Contextual Action / Status Strip inside Laptop Call */}
              {isPain && (
                <div className={s.callNoticeRow} data-tone="bad">
                  <span>
                    <b>49 direct uploads</b> choke home Wi-Fi — faces freeze and voices echo!
                  </span>
                  <button
                    type="button"
                    className={s.callPrimaryBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick?.(1);
                    }}
                  >
                    Open Meeting Link →
                  </button>
                </div>
              )}

              {isJoining && (
                <div className={s.callNoticeRow} data-tone="warn">
                  <span>
                    <b>Camera &amp; mic look great!</b> One click enters the central meeting room.
                  </span>
                  <button
                    type="button"
                    className={s.callPrimaryBtn}
                    data-tone="ok"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick?.(2);
                    }}
                  >
                    Join Meeting →
                  </button>
                </div>
              )}

              {/* Interactive Call Bar: Mute Mic · Camera · Share Screen · Raise Hand */}
              <div className={s.callControlBar} role="group" aria-label="Interactive call controls">
                <button
                  type="button"
                  className={s.callCtrlBtn}
                  data-off={micMuted}
                  aria-pressed={micMuted}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMicMuted((m) => !m);
                  }}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <rect x="6" y="2" width="4" height="7" rx="2" fill="currentColor" />
                    <path d="M4 8a4 4 0 0 0 8 0M8 12v2M6 14h4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    {micMuted && <path d="M2.5 2.5l11 11" stroke="#a8402f" strokeWidth="1.8" strokeLinecap="round" />}
                  </svg>
                  <span>{micMuted ? "Muted" : "Mute Mic"}</span>
                </button>

                <button
                  type="button"
                  className={s.callCtrlBtn}
                  data-off={camOff}
                  aria-pressed={camOff}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCamOff((c) => !c);
                  }}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <rect x="2" y="4.5" width="8.5" height="7" rx="1.6" fill="currentColor" />
                    <path d="M11 6.5l3-1.8v6.6l-3-1.8Z" fill="currentColor" />
                    {camOff && <path d="M2.5 2.5l11 11" stroke="#a8402f" strokeWidth="1.8" strokeLinecap="round" />}
                  </svg>
                  <span>{camOff ? "Cam Off" : "Camera"}</span>
                </button>

                <button
                  type="button"
                  className={s.callCtrlBtn}
                  data-active={sharingScreen}
                  aria-pressed={sharingScreen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSharingScreen((v) => !v);
                    if (step < 2) onPick?.(2);
                  }}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <rect x="2" y="3" width="12" height="8.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M8 9.5V5.5m0 0-2 2m2-2 2 2M5.5 13.5h5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{sharingScreen ? "Sharing" : "Share"}</span>
                </button>

                <button
                  type="button"
                  className={s.callCtrlBtn}
                  data-active={handRaised}
                  aria-pressed={handRaised}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHandRaised((h) => !h);
                  }}
                >
                  <span aria-hidden="true" style={{ fontSize: "11px", lineHeight: 1 }}>✋</span>
                  <span>{handRaised ? "Hand Up" : "Raise Hand"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* MIDDLE: LIVE RELAY BRIDGE (Your Laptop ↔ Live Relay Bridge ↔ Friends' Grid) */}
          <div className={s.relayBridge} aria-hidden="true">
            <span className={s.relayLabel} data-tone={isPain ? "bad" : isJoining ? "warn" : "ok"}>
              {isPain ? "49× direct" : isJoining ? "Join < 2s" : isWeakWifi ? "Voice 1st" : "1× Relay"}
            </span>
            <svg width="48" height="28" viewBox="0 0 48 28">
              <path
                d="M 4 14 L 44 14"
                stroke={isPain ? "#c96f62" : isJoining ? "#b7852b" : "#244019"}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {isPain ? (
                <text x="24" y="18" textAnchor="middle" fontSize="11" fontWeight="900" fill="#a8402f">
                  ✕
                </text>
              ) : (
                <>
                  <circle r="3.6" fill={isJoining ? "#b7852b" : "#244019"} stroke="#2a2622" strokeWidth="1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 4 14 L 44 14" />
                  </circle>
                  {isLive && (
                    <circle r="3.1" fill="#1e3568" stroke="#2a2622" strokeWidth="0.9">
                      <animateMotion dur="1.6s" begin="-0.7s" repeatCount="indefinite" path="M 44 14 L 4 14" />
                    </circle>
                  )}
                </>
              )}
            </svg>
            <span className={s.relaySubLabel}>
              {isPain ? "Choked!" : isJoining ? "Nearest hub" : isWeakWifi ? "Auto step" : "Live Bridge"}
            </span>
          </div>

          {/* RIGHT: FRIENDS' GRID + LIVE CALL QUALITY STRIP */}
          <div
            className={s.friendsDevice}
            data-focus={focusFriends}
            data-point-now={focusFriends ? "" : undefined}
            data-point-under={focusFriends ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.friendsNotch} aria-hidden="true" />
            <div className={s.friendsScreen}>
              <div className={s.friendsHeader}>
                <span>Friends&apos; Grid</span>
                <span className={s.friendsCountPill} data-tone={isPain ? "bad" : isLive ? "ok" : "warn"}>
                  {isPain ? "Lagging" : isJoining ? "49 waiting" : isWeakWifi ? "Voice Clear" : "49 in sync"}
                </span>
              </div>

              <div className={s.friendsBody}>
                {/* Synced Screen Share Indicator on Friends' Side */}
                {sharingScreen && isLive && (
                  <div className={s.friendsShareChip}>
                    🖥 Viewing Your Slides · Crisp text ✓
                  </div>
                )}

                {/* Mini 4-Tile Synced Friends' Grid */}
                <div className={s.friendsMiniGrid}>
                  {CALL_PARTICIPANTS.map((p) => {
                    const isYou = p.id === "you";
                    const isSpeaker = p.id === activeSpeakerId && isLive;
                    return (
                      <div
                        key={p.id}
                        className={s.friendsMiniTile}
                        data-tone={p.tone}
                        data-frozen={isPain}
                        data-soft={isLive && isWeakWifi}
                        data-speaking={isSpeaker}
                      >
                        <div className={s.friendsMiniTop}>
                          <b>{p.name}</b>
                          {isYou && handRaised ? (
                            <span aria-label="Hand raised">✋</span>
                          ) : isSpeaker ? (
                            <SoundWaveBars active={!isPain} bad={isPain} />
                          ) : (
                            <span className={s.miniDot} data-state={isPain ? "bad" : isLive ? "ok" : "warn"} />
                          )}
                        </div>
                        <span className={s.friendsMiniSub}>
                          {isPain
                            ? "Frozen · echo"
                            : isJoining
                              ? "Ready"
                              : isYou && camOff
                                ? "Cam off · clear"
                                : isWeakWifi
                                  ? "Soft · clear voice"
                                  : isSpeaker
                                    ? "Spotlight HD"
                                    : "Crisp tile"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Live Call Quality Meter Strip */}
                <div className={s.qualityCard} data-tone={isPain ? "bad" : isWeakWifi ? "warn" : "ok"}>
                  <div className={s.qualityHeader}>
                    <b>Call Quality</b>
                    <span className={s.latencyChip} data-tone={isPain ? "bad" : "ok"}>
                      {isPain ? "1,400 ms lag" : isJoining ? "Joining…" : "< 150 ms"}
                    </span>
                  </div>

                  <div className={s.meterRow}>
                    <div className={s.meterLabels}>
                      <span>Video clarity</span>
                      <b>{isPain ? "Frozen" : isJoining ? "Preview" : isWeakWifi ? "Soft (Auto)" : "Crisp HD"}</b>
                    </div>
                    <div className={s.meterTrack}>
                      <div
                        className={s.meterFill}
                        data-tone={isPain ? "bad" : isWeakWifi || isJoining ? "warn" : "ok"}
                        style={{ width: `${videoPct}%` }}
                      />
                    </div>
                  </div>

                  <div className={s.meterRow}>
                    <div className={s.meterLabels}>
                      <span>Voice clarity</span>
                      <b>{isPain ? "Choppy" : isJoining ? "Ready" : "Crystal Clear ✓"}</b>
                    </div>
                    <div className={s.meterTrack}>
                      <div
                        className={s.meterFill}
                        data-tone={isPain ? "bad" : isJoining ? "warn" : "ok"}
                        style={{ width: `${voicePct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    className={s.weakWifiToggle}
                    aria-pressed={isWeakWifi}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWeakWifi();
                    }}
                  >
                    {isWeakWifi ? "Weak Wi-Fi ON · Voice OK ✓" : "Simulate Weak Wi-Fi Dip"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why it helps + Real apps */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Instant face-to-face</span>
              <span className={s.introBenefitPill}>Clear voice first</span>
              <span className={s.introBenefitPill}>Works in big rooms</span>
              <span className={s.introBenefitPill}>Screen sharing</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Zoom</span>
              <span className={s.introAppPill}>Google Meet</span>
              <span className={s.introAppPill}>Teams</span>
              <span className={s.introAppPill}>FaceTime</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the everyday experience! Ready to see how engineers build it?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS: SFU MEDIA RELAY vs WEBRTC CALL SETUP (moments: 2)
 * ========================================================================== */

const CONF_PILLARS = [
  {
    id: "server" as const,
    title: "1 · Live Media Relay (SFU)",
    icon: "/icons/conf/sfu-grid.jpg",
    badge: "UDP · SRTP",
    meta: "Receive 1 stream per speaker and forward matching video layers to everyone in under 150 ms",
    heading: "Live Media Relay (SFU) — At a glance",
    tag: "Data Plane · Low Latency",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a smart post-office sorting desk: you hand in 1 copy of your letter (or 3 sizes), and the desk copies and forwards the right size to every teammate.",
      },
      {
        label: "What happens",
        text: "Each client uploads 1 Simulcast stream over UDP (User Datagram Protocol) + SRTP (Secure Real-Time Transport Protocol); the SFU (Selective Forwarding Unit) forwards packets without decoding video.",
      },
      {
        label: "Scale & latency",
        text: "Zero heavy video re-encoding on the server keeps hop latency ~5–15 ms (milliseconds) and lets one media node relay hundreds of streams.",
      },
      {
        label: "Core guarantee",
        text: "Drops late video packets instead of freezing the call, and prioritizes Opus audio packets so conversation stays natural under 150 ms.",
      },
    ],
    pro: "Cuts client upload bandwidth from O(N) down to O(1) while keeping server CPU (Central Processing Unit) usage tiny compared to re-encoding.",
    con: "Receivers still decode multiple video tiles locally, so large rooms cap active grid tiles (e.g., 9–25) and send lower-res Simulcast layers.",
  },
  {
    id: "client" as const,
    title: "2 · Call Setup & Signals (WebRTC)",
    icon: "/icons/conf/video-cam.jpg",
    badge: "WSS · ICE",
    meta: "Coordinate room join, codec negotiation, and firewall traversal before live media flows",
    heading: "Call Setup & Signals (WebRTC) — At a glance",
    tag: "Control Plane · Setup",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a conference receptionist who checks your invite, introduces you to the room, and hands you the exact door code before you start talking.",
      },
      {
        label: "What happens",
        text: "Browsers connect via WebSocket (WSS) to a Signaling Server to exchange SDP (Session Description Protocol) offers/answers and ICE (Interactive Connectivity Establishment) network paths.",
      },
      {
        label: "Firewall traversal",
        text: "STUN (Session Traversal Utilities for NAT) discovers your public IP:port; TURN (Traversal Using Relays around NAT) relays ~10–15% of calls behind strict corporate firewalls.",
      },
      {
        label: "Core guarantee",
        text: "Control messages are tiny JSON (JavaScript Object Notation) payloads (< 10 KB), completely separated from heavy megabit video traffic.",
      },
    ],
    pro: "Stateless Signaling Servers scale horizontally with standard load balancers and Redis pub/sub for room state and participant roster updates.",
    con: "If ICE negotiation or TURN fallback is misconfigured, corporate users behind symmetric NAT (Network Address Translation) get stuck on 'Connecting...'.",
  },
] as const;

export function ConfPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CONF_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CONF_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split every Video Conferencing system into two clean planes: the ultra-fast <b>Live Media Relay (SFU — Selective Forwarding Unit)</b> carrying UDP audio/video, and <b>Call Setup &amp; Signals (WebRTC — Web Real-Time Communication)</b> coordinating rooms and firewalls.
        </span>
      </div>

      <div className={s.grid2}>
        {CONF_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="SFU media relay flow: Speaker uploads 1 Simulcast UDP stream to SFU router which forwards 1080p to desktop and 360p to slow Wi-Fi phone">
              {/* Wires painted BEFORE nodes */}
              <path d="M 164 59 L 236 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 412 42 L 474 32" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 412 76 L 474 86" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.1s" path="M 164 59 L 236 59" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.5s" path="M 412 42 L 474 32" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.7s" path="M 412 76 L 474 86" />
              </circle>

              {/* Speaker */}
              <rect x="14" y="20" width="150" height="78" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="89" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Speaker (1 Upload)</text>
              <text x="89" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">1080p + 360p + 180p</text>
              <text x="89" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">UDP / SRTP (~3.2 Mbps)</text>

              {/* SFU Router */}
              <rect x="236" y="16" width="176" height="86" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="324" y="41" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">SFU Media Router</text>
              <text x="324" y="59" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Zero re-encoding!</text>
              <text x="324" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Picks best layer (~8 ms)</text>

              {/* Fast Desktop */}
              <rect x="474" y="10" width="192" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="488" y="29" fontSize="10.2" fontWeight="800" fill="#1e3568">Desktop → 1080p HD</text>
              <text x="488" y="44" fontSize="8.8" fontWeight="700" fill="#4f473f">Active speaker + Opus audio</text>

              {/* Slow Phone */}
              <rect x="474" y="64" width="192" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="488" y="83" fontSize="10.2" fontWeight="800" fill="#4f3285">Slow Wi-Fi → 180p</text>
              <text x="488" y="98" fontSize="8.8" fontWeight="700" fill="#4f473f">Voice still 100% crisp ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="WebRTC signaling flow: Browser sends SDP offer over WebSocket to Signaling Server and uses STUN or TURN to punch through NAT firewalls">
              {/* Wires painted BEFORE nodes */}
              <path d="M 158 59 L 220 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 384 59 L 444 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 576 59 L 604 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.1s" path="M 158 59 L 220 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 384 59 L 444 59" />
              </circle>

              {/* Browser Client */}
              <rect x="14" y="20" width="144" height="78" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="86" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">WebRTC Client</text>
              <text x="86" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">WSS Join + SDP Offer</text>
              <text x="86" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Tiny JSON (&lt; 10 KB)</text>

              {/* Signaling Server */}
              <rect x="220" y="18" width="164" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="302" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Signaling Server</text>
              <text x="302" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Room Auth + SDP Answer</text>
              <text x="302" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Assigns Nearest SFU</text>

              {/* STUN / TURN */}
              <rect x="444" y="20" width="132" height="78" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="510" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">STUN / TURN</text>
              <text x="510" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">ICE NAT Traversal</text>
              <text x="510" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Punch / Relay ✓</text>

              {/* Ready */}
              <rect x="604" y="24" width="64" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="636" y="55" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">ICE</text>
              <text x="636" y="72" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">OK ✓</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & MEDIA MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Zoom / Video Conferencing interview with crisp scope: 1:1 calls up to 100-person interactive rooms, < 150 ms (milliseconds) mouth-to-ear latency, crystal-clear audio priority, screen sharing, and optional cloud recording.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Mesh vs SFU Math",
    state: "O(N²) vs O(N)",
    tone: "bad" as const,
    note: "In a Peer-to-Peer (P2P) Mesh of 50 people, each laptop uploads 49 copies → 50 × 49 = 2,450 streams (~122 Mbps upload per laptop — impossible!). With an SFU (Selective Forwarding Unit), each person uploads ONCE and downloads only visible tiles!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Upload Bandwidth",
    state: "~3.2 Mbps / Speaker",
    tone: "ok" as const,
    note: "A speaker using Simulcast uploads 3 video layers + audio: 1080p (~2.5 Mbps) + 360p (~0.5 Mbps) + 180p (~0.15 Mbps) + Opus audio (~64 Kbps) ≈ ~3.2 Mbps (Megabits per second) total — fits comfortably on ordinary home Wi-Fi!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Latency < 150 ms",
    state: "Human Budget",
    tone: "warn" as const,
    note: "Above ~150 ms one-way delay, humans start accidentally interrupting each other! Budget every millisecond: Camera+Encode (~35 ms) + Network to Edge (~40 ms) + SFU Forward (~10 ms) + Jitter Buffer & Decode (~40 ms) = ~125 ms ✓.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Packet Loss",
    state: "Drop, Never Freeze",
    tone: "cache" as const,
    note: "TCP (Transmission Control Protocol) stalls the entire call waiting for 1 lost packet (head-of-line blocking). Real-time calls run on UDP (User Datagram Protocol) + Opus FEC (Forward Error Correction) + NACK (Negative Acknowledgement) for key video frames so 2–5% packet loss stays smooth!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Simulcast Layers",
    state: "1 Upload → 3 Qualities",
    tone: "db" as const,
    note: "Why does 1 slow phone never ruin HD video for everyone else? The sender encodes 3 Simulcast streams (1080p, 360p, 180p) at once; the SFU drops 1080p for weak Wi-Fi receivers and forwards 180p + full Opus audio with zero server transcoding!",
    anchor: { x: 340, y: 254 },
  },
];

export function ConfSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "bad" : idx === 2 ? "server" : idx === 3 ? "warn" : idx === 4 ? "cache" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Nail the 60-second video math: why 50-person Mesh explodes to 2,450 streams, how SFU caps speaker upload to ~3.2 Mbps (Megabits per second), staying under the 150 ms (milliseconds) latency budget, and Simulcast layers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Bandwidth, Latency Budget &amp; Simulcast Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Video conferencing sizing charts: scope, Mesh vs SFU math, upload bandwidth, 150ms latency budget, packet loss recovery, and Simulcast layers">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Group Video & Audio", d: "1:1 calls up to 100-person interactive rooms" },
                    { t: "2. Screen Sharing", d: "Crisp high-res slides + presenter camera" },
                    { t: "3. Adaptive Quality", d: "Slow Wi-Fi lowers video, keeps voice clear" },
                    { t: "4. Cloud Recording", d: "Optional async MP4 saved after meeting" },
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
                    { t: "Ultra-Low Latency", d: "< 150 ms mouth-to-ear for natural talk" },
                    { t: "Audio-First Priority", d: "Never drop Opus voice to save 1080p video" },
                    { t: "Firewall Friendly", d: "Works behind home NAT & corporate VPNs" },
                    { t: "Global Edge Scale", d: "Regional SFUs close to callers worldwide" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: MESH VS SFU MATH */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7c271b">50-Person Call: Why Peer-to-Peer Mesh Explodes O(N²)</text>

                  {/* Mesh Bar */}
                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#a8402f">P2P Mesh (50×49)</text>
                  <rect x="184" y="66" width="450" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="409" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">
                    49 uploads/laptop → ~122 Mbps upload (2,450 total streams ✕)
                  </text>

                  {/* SFU Bar */}
                  <text x="40" y="134" fontSize="10.8" fontWeight="800" fill="#244019">SFU Router (1×)</text>
                  <rect x="184" y="116" width="450" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="184" y="116" width="84" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="226" y="134" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">1 Upload</text>
                  <text x="280" y="134" fontSize="9.8" fontWeight="800" fill="#244019">
                    ~3.2 Mbps upload per laptop → 38× less client upload ✓
                  </text>

                  {/* Animated dot */}
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 192 130 L 260 130" />
                  </circle>

                  {/* Takeaway cards */}
                  <rect x="40" y="168" width="286" height="62" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="54" y="191" fontSize="10.6" fontWeight="800" fill="#7c271b">Mesh Breaking Point</text>
                  <text x="54" y="211" fontSize="9.2" fontWeight="700" fill="#4f473f">Great for 2–4 people; chokes past ~6 callers</text>

                  <rect x="344" y="168" width="296" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="358" y="191" fontSize="10.6" fontWeight="800" fill="#244019">SFU Scaling Secret</text>
                  <text x="358" y="211" fontSize="9.2" fontWeight="700" fill="#4f473f">Active-speaker detection forwards top 9–25 tiles</text>
                </>
              )}

              {/* STEP 3: UPLOAD BANDWIDTH */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Per-Speaker Upload Budget: ~3.2 Mbps Total (Simulcast + Audio)</text>

                  {[
                    { name: "1080p High Layer", bw: "~2.50 Mbps", w: 340, fill: "#dfebf9", stroke: "#1e3568", note: "Main active speaker" },
                    { name: "360p Medium Layer", bw: "~0.50 Mbps", w: 120, fill: "#fff3d6", stroke: "#b7852b", note: "Gallery grid tile" },
                    { name: "180p Low Layer", bw: "~0.15 Mbps", w: 68, fill: "#f2eaf9", stroke: "#4f3285", note: "Weak Wi-Fi fallback" },
                    { name: "Opus Audio", bw: "~0.06 Mbps", w: 46, fill: "#e2f2d7", stroke: "#244019", note: "Highest priority ✓" },
                  ].map((row, ri) => {
                    const y = 64 + ri * 42;
                    return (
                      <g key={row.name}>
                        <text x="40" y={y + 19} fontSize="10.2" fontWeight="800" fill="#2a2622">{row.name}</text>
                        <rect x="176" y={y + 3} width={row.w} height="24" rx="8" fill={row.fill} stroke={row.stroke} strokeWidth="1.6" />
                        <text x={186 + row.w} y={y + 19} fontSize="9.4" fontWeight="800" fill={row.stroke}>
                          {row.bw} · {row.note}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}

              {/* STEP 4: LATENCY < 150 MS */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Mouth-to-Ear Latency Budget: Stay Under 150 ms (Target ~125 ms)</text>

                  {/* Pipeline wire painted BEFORE boxes */}
                  <path d="M 60 116 L 620 116" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" path="M 60 116 L 620 116" />
                  </circle>

                  {[
                    { x: 36, t: "Capture+Enc", ms: "~35 ms", fill: "#dfebf9", stroke: "#1e3568" },
                    { x: 188, t: "Edge RTT/2", ms: "~40 ms", fill: "#fff3d6", stroke: "#b7852b" },
                    { x: 340, t: "SFU Route", ms: "~10 ms", fill: "#e2f2d7", stroke: "#244019" },
                    { x: 492, t: "Jitter+Dec", ms: "~40 ms", fill: "#f2eaf9", stroke: "#4f3285" },
                  ].map((hop) => (
                    <g key={hop.t}>
                      <rect x={hop.x} y="76" width="136" height="80" rx="12" fill={hop.fill} stroke={hop.stroke} strokeWidth="1.7" />
                      <text x={hop.x + 68} y="106" textAnchor="middle" fontSize="10.8" fontWeight="800" fill={hop.stroke}>{hop.t}</text>
                      <rect x={hop.x + 24} y="118" width="88" height="24" rx="8" fill="#fff" stroke={hop.stroke} strokeWidth="1.2" />
                      <text x={hop.x + 68} y="134" textAnchor="middle" fontSize="10.2" fontWeight="900" fill={hop.stroke}>{hop.ms}</text>
                    </g>
                  ))}

                  <rect x="40" y="180" width="600" height="48" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="201" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">
                    Total = ~125 ms (&lt; 150 ms ITU-T G.114 conversational threshold ✓)
                  </text>
                  <text x="340" y="218" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    If delay exceeds 250–300 ms, callers hear awkward pauses and accidentally talk over each other
                  </text>
                </>
              )}

              {/* STEP 5: PACKET LOSS */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="308" height="232" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="174" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">TCP Retransmit (Bad ✕)</text>
                  <rect x="38" y="64" width="272" height="54" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="174" y="86" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">1 Lost Packet → Freeze Everything</text>
                  <text x="174" y="104" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Head-of-line blocking stalls live audio!</text>
                  <rect x="38" y="132" width="272" height="98" rx="11" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="52" y="156" fontSize="9.6" fontWeight="800" fill="#7c271b">Why TCP Fails Live Calls:</text>
                  <text x="52" y="176" fontSize="9.1" fontWeight="700" fill="#4f473f">• Waits 100–300 ms for an old frame</text>
                  <text x="52" y="194" fontSize="9.1" fontWeight="700" fill="#4f473f">• Stale audio arrives too late to speak</text>
                  <text x="52" y="212" fontSize="9.1" fontWeight="700" fill="#4f473f">• Causes robotic catch-up bursts</text>

                  <rect x="352" y="18" width="308" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="506" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">UDP + FEC / PLC (Winner ✓)</text>
                  <rect x="370" y="64" width="272" height="54" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="506" y="86" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Drop Late Frames, Keep Moving</text>
                  <text x="506" y="104" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Survives 2–5% Wi-Fi loss smoothly ✓</text>
                  <rect x="370" y="132" width="272" height="98" rx="11" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="384" y="156" fontSize="9.6" fontWeight="800" fill="#244019">3 Real-Time Repair Tricks:</text>
                  <text x="384" y="176" fontSize="9.1" fontWeight="700" fill="#4f473f">• FEC (Forward Error Correction) redundancy</text>
                  <text x="384" y="194" fontSize="9.1" fontWeight="700" fill="#4f473f">• Opus PLC (Packet Loss Concealment)</text>
                  <text x="384" y="212" fontSize="9.1" fontWeight="700" fill="#4f473f">• NACK / PLI requests keyframe if needed</text>
                </>
              )}

              {/* STEP 6: SIMULCAST LAYERS */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 170 116 L 244 116" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 420 82 L 486 50" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 420 116 L 486 116" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 420 150 L 486 182" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 170 116 L 244 116" />
                  </circle>
                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.3s" path="M 420 82 L 486 50" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.6s" path="M 420 116 L 486 116" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.9s" path="M 420 150 L 486 182" />
                  </circle>

                  {/* Sender */}
                  <rect x="20" y="54" width="150" height="124" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="95" y="82" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Speaker Upload</text>
                  <rect x="36" y="92" width="118" height="22" rx="7" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="95" y="107" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">High · 1080p</text>
                  <rect x="36" y="118" width="118" height="22" rx="7" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="95" y="133" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Mid · 360p</text>
                  <rect x="36" y="144" width="118" height="22" rx="7" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="95" y="159" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">Low · 180p</text>

                  {/* SFU */}
                  <rect x="244" y="48" width="176" height="136" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="332" y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">SFU Switchboard</text>
                  <text x="332" y="100" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Reads RTCP Receiver Reports</text>
                  <rect x="262" y="114" width="140" height="32" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="332" y="134" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Zero Server Transcode ✓</text>
                  <text x="332" y="168" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Drops unwanted layers per user</text>

                  {/* 3 Receivers */}
                  <rect x="486" y="24" width="174" height="50" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="500" y="46" fontSize="10.2" fontWeight="800" fill="#1e3568">Fiber Desktop → 1080p</text>
                  <text x="500" y="62" fontSize="8.8" fontWeight="700" fill="#4f473f">Pinned main speaker view</text>

                  <rect x="486" y="91" width="174" height="50" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="500" y="113" fontSize="10.2" fontWeight="800" fill="#6b4910">Laptop Grid → 360p</text>
                  <text x="500" y="129" fontSize="8.8" fontWeight="700" fill="#4f473f">Small tile saves CPU &amp; data</text>

                  <rect x="486" y="158" width="174" height="50" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="500" y="180" fontSize="10.2" fontWeight="800" fill="#4f3285">3G / Weak Wi-Fi → 180p</text>
                  <text x="500" y="196" fontSize="8.8" fontWeight="700" fill="#4f473f">Audio stays 100% crisp ✓</text>

                  {/* Bottom summary */}
                  <rect x="86" y="220" width="508" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="340" y="240" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    SVC (Scalable Video Coding) goes even further: 1 layered bitstream with base + enhancement layers!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and media math steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Mesh / TCP Risk</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />SFU / Audio Priority</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />150 ms Budget</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Simulcast Layers</span>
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
    pill: "1 · P2P Mesh",
    state: "2–4 Callers · Direct",
    tone: "info" as const,
    latency: "~60 ms (2–4)",
    latencyTone: "client" as const,
    note: "Start with Peer-to-Peer (P2P) Mesh: 2–4 laptops send encrypted media directly to each other with zero media-server bill. Above ~6 participants, N×(N−1) uploads saturate home Wi-Fi and laptop CPU!",
    anchor: { x: 80, y: 20 },
  },
  {
    pill: "2 · Signaling Server",
    state: "WSS + SDP Handshake",
    tone: "warn" as const,
    latency: "Control Only",
    latencyTone: "warn" as const,
    note: "Add a stateless Signaling Server over WebSocket (WSS). It authenticates room joins, manages participant roster via Redis, and exchanges SDP (Session Description Protocol) + ICE (Interactive Connectivity Establishment) messages — never touching heavy video!",
    anchor: { x: 528, y: 18 },
  },
  {
    pill: "3 · STUN/TURN NAT",
    state: "Firewall Traversal",
    tone: "db" as const,
    latency: "~95 ms ✓",
    latencyTone: "db" as const,
    note: "Most laptops hide behind home/office NAT (Network Address Translation). STUN (Session Traversal Utilities for NAT) discovers public IP:port for ~85% of users; TURN (Traversal Using Relays around NAT) relays the remaining ~10–15% behind strict corporate firewalls.",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "4 · SFU Media Router",
    state: "1 Upload → 50+ Users",
    tone: "ok" as const,
    latency: "~110 ms ✓",
    latencyTone: "server" as const,
    note: "Drop in Regional SFU (Selective Forwarding Unit) Media Routers! Every caller uploads 1 stream over UDP/SRTP to the closest regional edge SFU, which forwards packets to the rest of the room with ~10 ms server hop.",
    anchor: { x: 528, y: 98 },
  },
  {
    pill: "5 · Simulcast Layers",
    state: "180p / 360p / 1080p",
    tone: "cache" as const,
    latency: "~125 ms ✓",
    latencyTone: "cache" as const,
    note: "Enable Simulcast + GCC (Google Congestion Control): each speaker uploads 1080p, 360p, and 180p layers. The SFU dynamically picks the matching layer per receiver so slow Wi-Fi never degrades HD callers!",
    anchor: { x: 528, y: 98 },
  },
  {
    pill: "6 · Recording Pipeline",
    state: "Async Cloud Mux",
    tone: "ok" as const,
    latency: "Zero Live Lag",
    latencyTone: "server" as const,
    note: "Never mix MP4 recordings on the hot SFU! Subscribe a separate headless Recording Worker to the SFU, write raw tracks to Object Storage (S3), and asynchronously composite + transcode the final replay video.",
    anchor: { x: 528, y: 254 },
  },
];

export function ConfArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasSignal = idx >= 1;
  const hasNat = idx >= 2;
  const hasSfu = idx >= 3;
  const hasSimulcast = idx >= 4;
  const hasRecord = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Video Conferencing architecture step by step: P2P Mesh → WebSocket Signaling → STUN/TURN NAT traversal → Regional SFU Media Router → Simulcast Layers → Asynchronous Cloud Recording.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Client → NAT → Signaling / SFU / Recorder</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated video conferencing architecture diagram showing Callers, STUN/TURN NAT, Signaling Server, SFU Media Router with Simulcast, and Async Recording Pipeline">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              {/* Callers -> NAT / Edge */}
              <path d="M 142 132 L 194 132" stroke={hasNat ? "#4f3285" : "#1e3568"} strokeWidth="2.4" fill="none" />
              {/* Edge -> Signaling */}
              <path
                d="M 326 104 L 368 104 L 368 50 L 404 50"
                stroke={hasSignal ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasSignal ? "2.3" : "1.5"}
                strokeDasharray={hasSignal ? "5 3" : "4 4"}
                fill="none"
              />
              {/* Edge -> SFU Media Router */}
              <path
                d="M 326 132 L 404 132"
                stroke={hasSfu ? "#244019" : "#d6cfc4"}
                strokeWidth={hasSfu ? "2.6" : "1.5"}
                strokeDasharray={hasSfu ? undefined : "4 4"}
                fill="none"
              />
              {/* SFU -> Async Recorder (via right rail or bottom branch) */}
              <path
                d="M 326 160 L 368 160 L 368 214 L 404 214"
                stroke={hasRecord ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasRecord ? "2.3" : "1.5"}
                strokeDasharray={hasRecord ? undefined : "4 4"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.2" fill={hasNat ? "#4f3285" : "#1e3568"} stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.1s" path="M 142 132 L 194 132" />
              </circle>
              {hasSignal && (
                <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 326 104 L 368 104 L 368 50 L 404 50" />
                </circle>
              )}
              {hasSfu && (
                <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.0s" repeatCount="indefinite" begin="-0.2s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {hasRecord && (
                <circle r="4.1" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.6s" path="M 326 160 L 368 160 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Callers / Devices */}
              <rect x="18" y="62" width="124" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth={idx === 0 ? "2.3" : "1.8"} />
              <image href="/icons/conf/video-cam.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">
                {idx === 0 ? "P2P Callers" : "WebRTC Clients"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">
                {hasSimulcast ? "1080p·360p·180p" : idx === 0 ? "Direct Mesh" : "1 Upload Stream"}
              </text>

              {/* Center: NAT / STUN / TURN Gateway */}
              <rect
                x="194"
                y="62"
                width="132"
                height="140"
                rx="15"
                fill={hasNat ? "#f2eaf9" : "#fff"}
                stroke={idx === 2 ? "#4f3285" : "#2a2622"}
                strokeWidth={idx === 2 ? "2.3" : "1.8"}
              />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasNat ? "#4f3285" : "#2a2622"}>
                {hasNat ? "STUN / TURN" : "Home Router"}
              </text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill="#fff" stroke={hasNat ? "#4f3285" : "#2a2622"} strokeWidth="1.2" />
              <text x="260" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={hasNat ? "#4f3285" : "#4f473f"}>
                {hasNat ? "ICE NAT Punch ✓" : "Blocked by NAT?"}
              </text>

              {/* Top-Right: Signaling Server */}
              <g opacity={hasSignal ? 1 : 0.36}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 1 ? "2.3" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#6b4910">
                  Signaling Server (WSS + Redis)
                </text>
                <text x="420" y="60" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  SDP Offer/Answer · ICE · Room Auth (No Video)
                </text>
              </g>

              {/* Middle-Right: Regional SFU Media Router */}
              <g opacity={hasSfu ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill={hasSimulcast ? "#e2f2d7" : "#f5fbf0"}
                  stroke="#244019"
                  strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#244019">
                  {hasSimulcast ? "Regional SFU + Simulcast ✓" : "SFU Media Router (UDP/SRTP)"}
                </text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  {hasSimulcast
                    ? "Forwards 1080p/360p/180p + Opus Audio (~10 ms)"
                    : "Receives 1 upload → selectively forwards to room"}
                </text>
              </g>

              {/* Bottom-Right: Async Recording Pipeline */}
              <g opacity={hasRecord ? 1 : 0.36}>
                <rect
                  x="404"
                  y="178"
                  width="258"
                  height="74"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 5 ? "2.3" : "1.6"}
                />
                <text x="420" y="200" fontSize="11.2" fontWeight="800" fill="#7b2541">
                  Async Recording Pipeline (S3)
                </text>
                <rect x="420" y="212" width="226" height="28" rx="8" fill="#fff" stroke="#7b2541" strokeWidth="1.2" />
                <text x="533" y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7b2541">
                  Headless Bot → Raw Tracks → Async MP4 Mux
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Signaling (WSS)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />STUN / TURN NAT</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />SFU + Simulcast</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Async Recording</span>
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
    pill: "1/4 · Mesh vs SFU vs MCU",
    state: "SFU sweet spot",
    tone: "ok" as const,
    title: "1/4 · Mesh vs SFU vs MCU",
    sub: "Direct vs Forward vs Re-Encode",
    points: [
      "Mesh: zero server cost, breaks past ~4–6 callers",
      "SFU: 1 upload, forwards layers, low CPU & ~10 ms",
      "MCU: mixes 1 grid video, huge GPU/CPU bill + lag",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Mesh works for 1:1 and tiny calls. MCU (Multipoint Control Unit) decodes and stitches everyone into 1 stream (expensive CPU/GPU and adds delay). SFU (Selective Forwarding Unit) wins modern Zoom/Meet rooms: low server CPU, adaptive Simulcast, and < 150 ms latency!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · UDP vs TCP",
    state: "Speed beats perfection",
    tone: "info" as const,
    title: "2/4 · UDP vs TCP Transport",
    sub: "Drop stale frame vs stall whole call",
    points: [
      "UDP (User Datagram Protocol): zero head-of-line stall",
      "TCP retransmits freeze audio on 1% Wi-Fi loss",
      "Fallback to TCP/TLS 443 only via TURN firewall",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Always send live WebRTC media over UDP (SRTP/DTLS) because a 300 ms late video frame is useless. Only fall back to TCP/TLS port 443 through a TURN relay when a strict corporate firewall blocks all UDP traffic.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Audio Priority",
    state: "Voice never drops",
    tone: "warn" as const,
    title: "3/4 · Audio-First Degradation",
    sub: "Protect 64 Kbps Opus over 1080p",
    points: [
      "Users forgive soft video; choppy voice ruins calls",
      "Drop 1080p → 360p → 180p → audio-only on weak Wi-Fi",
      "Opus FEC + PLC hides 2–5% packet loss cleanly",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Under congestion, Bandwidth Estimation (GCC) immediately steps down video bitrate or pauses off-screen video tiles while reserving ~64 Kbps for Opus audio with FEC (Forward Error Correction) so teammates keep talking uninterrupted.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Region Edge",
    state: "Geo-nearest SFU",
    tone: "db" as const,
    title: "4/4 · Regional Edge & Cascading",
    sub: "Keep first hop under ~30 ms",
    points: [
      "Route callers to nearest regional SFU via Geo-DNS",
      "Cascade SFUs over private cloud backbone for global calls",
      "Re-home rooms cleanly if an edge SFU node fails",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Sending Tokyo-to-London packets across public internet adds jitter and packet loss. Place SFU clusters in global edge regions and cascade SFU-to-SFU over a managed backbone so every user gets a fast < 30 ms local first hop!",
    anchor: { x: 505, y: 256 },
  },
];

export function ConfTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 architectural trade-offs interviewers probe in every Zoom design: Mesh vs SFU vs MCU, UDP vs TCP, Audio-First degradation, and Regional Edge SFU cascading.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Video Conferencing Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "server" : idx === 1 ? "client" : idx === 2 ? "warn" : "db"}>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Mesh vs SFU vs MCU, UDP vs TCP, Audio Priority, and Region Edge">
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
 * 5. STEP 6 — CHOOSE THE RIGHT VIDEO CONFERENCING PROFILE (moments: 4)
 * ========================================================================== */

const CONF_CHOOSE_CASES = [
  {
    id: "oneonone",
    title: "1 · 1:1 Call",
    signal: "Two teammates or friends — lowest latency & zero media-server bill",
    winner: "p2p" as const,
    winnerTone: "client" as const,
    winnerLabel: "P2P WebRTC",
    winnerTools: "Direct Mesh · STUN · TURN Fallback",
    why: "With only 2 people, Peer-to-Peer (P2P) WebRTC sends encrypted UDP directly between devices after Signaling + STUN — giving the lowest latency (~60 ms) and near-zero server cost.",
    switchLater: "Seamlessly upgrade the room to an SFU (Selective Forwarding Unit) the moment a 3rd or 5th participant joins or cloud recording is enabled.",
    p2pNote: "Winner! Direct ~60 ms · zero SFU cost",
    sfuNote: "Adds server cost not needed for 2 callers",
    cascadeNote: "Massive overkill for a 1:1 conversation",
  },
  {
    id: "team",
    title: "2 · 20-Person Team",
    signal: "Interactive standup or class — everyone talks & shares screens",
    winner: "sfu" as const,
    winnerTone: "server" as const,
    winnerLabel: "SFU + Simulcast",
    winnerTools: "Regional SFU · 180p/360p/1080p · Opus",
    why: "An SFU (Selective Forwarding Unit) caps every laptop to 1 Simulcast upload (~3.2 Mbps), forwards the right layer to each teammate's Wi-Fi, and keeps interactive delay under 150 ms.",
    switchLater: "Add multi-region SFU cascading if half the team joins from Europe and the other half joins from Asia.",
    p2pNote: "Broken: 19 uploads per laptop kills Wi-Fi!",
    sfuNote: "Winner! 1 upload + adaptive Simulcast ✓",
    cascadeNote: "Single regional SFU easily handles 20 users",
  },
  {
    id: "townhall",
    title: "3 · 500-Person Town Hall",
    signal: "3 executives speaking, 497 employees watching live with Q&A",
    winner: "cascade" as const,
    winnerTone: "db" as const,
    winnerLabel: "Cascaded SFU + CDN",
    winnerTools: "Speaker SFU → Edge SFUs / LL-HLS CDN",
    why: "Keep the 3 speakers on a low-latency SFU (< 150 ms) and fan out to 497 viewers via Cascaded SFUs or Low-Latency HLS (HTTP Live Streaming) CDN (Content Delivery Network) edges (~2–3 s viewer delay).",
    switchLater: "Promote any viewer who clicks 'Raise Hand' from the CDN viewer tier onto the live SFU speaker tier in ~1 second!",
    p2pNote: "Impossible at 500 participants",
    sfuNote: "Single SFU hits NIC bandwidth ceiling",
    cascadeNote: "Winner! Fan-out to thousands effortlessly ✓",
  },
  {
    id: "webinar",
    title: "4 · Recorded Webinar",
    signal: "Live presentation + downloadable crisp MP4 replay immediately after",
    winner: "sfu" as const,
    winnerTone: "warn" as const,
    winnerLabel: "SFU + Async Recorder",
    winnerTools: "Live SFU · Headless Bot · S3 Transcode",
    why: "Keep live presenters on the SFU while a separate headless Recording Bot subscribes to the room, saves raw tracks to Object Storage (S3), and asynchronously composites the MP4 without adding 1 ms of live lag.",
    switchLater: "Add live transcription & AI meeting summaries by tapping the same audio track from the Recording Bot.",
    p2pNote: "Cannot reliably record in cloud if host drops",
    sfuNote: "Winner! Zero live lag + durable MP4 ✓",
    cascadeNote: "Combine with CDN fan-out if > 500 viewers",
  },
] as const;

export function ConfChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CONF_CHOOSE_CASES.length - 1);
  const c = CONF_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "p2p",
      label: "P2P Direct Mesh (STUN + TURN)",
      icon: "/icons/conf/video-cam.jpg",
      y: 18,
      note: c.p2pNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "p2p",
    },
    {
      key: "sfu",
      label: "Regional SFU + Simulcast (+ Async Bot)",
      icon: "/icons/conf/sfu-grid.jpg",
      y: 74,
      note: c.sfuNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "sfu",
    },
    {
      key: "cascade",
      label: "Cascaded Edge SFUs + LL-HLS CDN",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.cascadeNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "cascade",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[1];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Video Conferencing scenarios to the winning media topology in 5 seconds: P2P Mesh, Regional SFU + Simulcast, or Cascaded SFU + CDN fan-out.
        </span>
      </div>

      <div className={s.grid4}>
        {CONF_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning video conferencing topology comparison for ${c.title}`}>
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
    say: "Point at the Video Call Hub: Start with the 150 ms latency budget and why 50-person Mesh explodes (2,450 streams), then walk the 3 branches — Signaling & NAT (WebSocket + STUN/TURN), SFU & Simulcast (1 upload → 180p/360p/1080p), and UDP + Audio-First resilience with async cloud recording.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · 50-Person Bandwidth",
    say: "Point at Branch 2 (SFU & Simulcast): In a 50-person P2P Mesh, every laptop uploads 49 copies (~122 Mbps!). With an SFU (Selective Forwarding Unit), each speaker uploads ONCE (~3.2 Mbps) and the SFU selectively forwards only the active speaker + visible grid tiles with zero server video re-encoding.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q2 · Behind Firewall",
    say: "Point at Branch 1 (Signaling & NAT): Clients first exchange SDP and ICE candidates over WebSocket Signaling. STUN discovers public IP:port for ~85% of home/office NATs; when a strict corporate firewall blocks UDP, ICE automatically falls back to a TURN relay over TLS port 443.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q3 · Lag vs Freezing",
    say: "Point at Branch 3 (UDP & Audio-First): TCP retransmissions cause head-of-line blocking that freezes live calls. We stream media over UDP (SRTP) and drop late video frames instead of stalling, using Opus FEC (Forward Error Correction) and PLC to keep conversation smooth under 150 ms.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Slow Wi-Fi",
    say: "Point above Branch 2 wire: With Simulcast, senders publish 1080p, 360p, and 180p layers simultaneously. When one attendee's Wi-Fi drops, GCC congestion control tells the SFU to switch that single user to 180p (or audio-only) while reserving 64 Kbps for crisp Opus voice — nobody else's HD stream is affected!",
    anchor: { x: 266, y: 112 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why does 50-person Mesh fail, and how does an SFU fix bandwidth?",
    a: "Mesh needs 50×49 = 2,450 streams (~122 Mbps upload/laptop). An SFU caps upload to 1 stream (~3.2 Mbps) and forwards only visible tiles without transcoding.",
  },
  {
    tab: 2,
    q: "Q2 · How do callers connect behind strict corporate firewalls & NAT?",
    a: "WebRTC ICE tries STUN first (~85% direct UDP) and automatically falls back to a TURN relay over TCP/TLS port 443 for the remaining ~10–15%.",
  },
  {
    tab: 3,
    q: "Q3 · Why UDP instead of TCP? How do you avoid freezing on packet loss?",
    a: "TCP head-of-line blocking freezes audio on 1 lost packet. UDP drops late video frames and uses Opus FEC + PLC + NACK to stay under 150 ms.",
  },
  {
    tab: 4,
    q: "Q4 · How do you keep voice clear for 1 user on slow Wi-Fi without hurting HD users?",
    a: "Simulcast uploads 1080p/360p/180p; the SFU drops only the weak Wi-Fi user to 180p while protecting 64 Kbps Opus audio priority.",
  },
] as const;

const PITCH_30S =
  "A real-time Video Conferencing system like Zoom separates Control Plane from Media Plane to keep mouth-to-ear latency under 150 ms (milliseconds). First, stateless WebSocket Signaling Servers handle room auth, SDP (Session Description Protocol) negotiation, and ICE (Interactive Connectivity Establishment) using STUN for public IP discovery and TURN relays for strict corporate firewalls. Second, instead of Peer-to-Peer Mesh which explodes at O(N²) bandwidth (2,450 streams for 50 people), callers upload 1 Simulcast stream (~3.2 Mbps across 1080p, 360p, and 180p layers) over UDP (User Datagram Protocol) + SRTP to a geo-nearest Regional SFU (Selective Forwarding Unit). The SFU forwards the best video layer per receiver without heavy server transcoding, prioritizes 64 Kbps Opus audio with FEC (Forward Error Correction) when Wi-Fi slows down, cascades across regions for global calls, and attaches an async headless Recording Bot to S3 so cloud recording never adds live lag.";

const MEMORY_PILLS = [
  "Mouth-to-Ear Latency < 150 ms",
  "50-Person Mesh = 2,450 Streams vs SFU 1 Upload",
  "Signaling (WSS/SDP) + STUN/TURN NAT",
  "Simulcast: 1080p · 360p · 180p (~3.2 Mbps)",
  "UDP + Opus FEC > TCP (No Freeze)",
  "Async Headless Bot → S3 Cloud Recording",
];

export function ConfInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showSignal = idx === 0 || idx === 2;
  const showSfu = idx === 0 || idx === 1 || idx === 4;
  const showUdp = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Video Conferencing whiteboard: connect the core call hub to Signaling &amp; NAT (WebRTC), SFU &amp; Simulcast Scale, and UDP Audio-First Resilience + Async Recording.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Video Call Hub to Signaling and NAT, SFU and Simulcast Scale, and UDP Audio-First Resilience">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Video Call Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/conf/video-cam.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Video Call Hub</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">&lt; 150 ms · 100 Users</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showSignal ? "#b7852b" : "#d6cfc4"} strokeWidth={showSignal ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showSfu ? "#244019" : "#d6cfc4"} strokeWidth={showSfu ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showUdp ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showUdp ? "2.4" : "1.5"}
            strokeDasharray={idx === 3 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE pills */}
          {showSignal && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showSfu && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.7s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showUdp && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Slow Wi-Fi Simulcast pill on Branch 2 wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 4 && (
            <g>
              <rect x="194" y="120" width="144" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                180p Video · Crisp Voice
              </text>
            </g>
          )}

          {/* Branch 1: Signaling & NAT */}
          <g opacity={showSignal ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Signaling &amp; NAT (WebRTC)</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">WSS + SDP · STUN (85%) · TURN (15%)</text>
          </g>

          {/* Branch 2: SFU & Simulcast */}
          <g opacity={showSfu ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 1 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/conf/sfu-grid.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · SFU &amp; Simulcast (Scale)</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">1 Upload (~3.2 Mbps) · 180p/360p/1080p</text>
          </g>

          {/* Branch 3: UDP & Audio-First */}
          <g opacity={showUdp ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 3 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/video/adaptive-bars.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · UDP &amp; Audio-First (&lt; 150 ms)</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Drop Late Video · Opus FEC · Async S3</text>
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
          <span>State &lt; 150 ms budget, 50-person Mesh explosion (2,450 streams), and ~3.2 Mbps Simulcast upload.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Control &amp; Media</small>
          <span>WebSocket Signaling + STUN/TURN for setup; Regional SFU over UDP/SRTP for live media.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Network</small>
          <span>Simulcast layer switching for slow Wi-Fi, Opus audio priority, edge cascading, and async S3 recording.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I separate WebSocket Signaling + STUN/TURN NAT traversal from Regional SFU Media Routers over UDP/SRTP, use 3-layer Simulcast so one slow Wi-Fi user drops to 180p while keeping 64 Kbps Opus audio crisp, and offload cloud recording to an async headless bot.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will stream everyone&apos;s video over TCP WebSockets through my main Node.js API server and decode + stitch every room on the server into one grid.&rdquo;
        </div>
      </div>
    </div>
  );
}
