"use client";

/*
 * Bespoke white-stage visual scenes for Key-Value Store (Dynamo):
 *   1. DynamoIntroScene     (dyn-intro, moments: 4)        — End-user intro: The Pain, Save a Key, Copy to 3 Servers, Server Dies, Still Works!
 *   2. DynamoPillarsScene   (dyn-pillars, moments: 2)      — Consistent Hashing (Split) vs Quorum Copies (Survive Crash) + At a glance + mini SVG
 *   3. DynamoSizingScene    (dyn-sizing, moments: 6)       — Scope, 100K Ops/s, Replication N=3, W + R > N Rule, Virtual Nodes, Disk Engine
 *   4. DynamoArchScene      (dyn-architecture, moments: 6) — Single Box, Hash Ring, N=3 Replication, Quorum Read/Write, Hinted Handoff, Anti-Entropy Merkle
 *   5. DynamoTradeoffsScene (dyn-tradeoffs, moments: 4)    — 2×2 Next-synced spotlight grid: Consistency vs Latency, Sloppy vs Strict Quorum, LWW vs Vector Clocks, Gossip Detection
 *   6. DynamoChooseScene    (dyn-choose, moments: 4)       — Shopping Cart, User Sessions, Bank Balance, Analytics Counters
 *   7. DynamoInterviewScene (dyn-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./DynamoScene.module.css";

/* ============================================================================
 * 1. STEP 1 — WHAT IS A DISTRIBUTED KEY-VALUE STORE? (Mini CLI ↔ 3-Locker Cluster)
 * ========================================================================== */

const INTRO_STEPS = [
  "1 · The Pain",
  "2 · Save a Key",
  "3 · Copy to 3 Servers",
  "4 · Server Dies, Still Works!",
] as const;

const INTRO_KEYS = [
  { key: "user:42", val: "Maya", label: "user:42 → Maya", fill: "#dfebf9", stroke: "#1e3568", ink: "#1e3568" },
  { key: "cart:9", val: "2 items", label: "cart:9 → 2 items", fill: "#fff3d6", stroke: "#b7852b", ink: "#6b4910" },
  { key: "theme:1", val: "Dark", label: "theme:1 → Dark", fill: "#f2eaf9", stroke: "#4f3285", ink: "#4f3285" },
] as const;

function DataCubeGlyph({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <g>
      <rect x="-7.5" y="-6.5" width="15" height="13" rx="3.5" fill={fill} stroke={stroke} strokeWidth="1.6" />
      <line x1="-3.5" y1="-1.8" x2="3.5" y2="-1.8" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
      <line x1="-3.5" y1="2.2" x2="1.8" y2="2.2" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

export function DynamoIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [keyIdx, setKeyIdx] = useState(0);
  const [override, setOverride] = useState<{
    at: number;
    op?: "PUT" | "GET";
    saved?: boolean;
    copied3?: boolean;
    bDead?: boolean;
    readCount?: number;
  } | null>(null);

  const cur = override && override.at === step ? override : null;
  const activeOp: "PUT" | "GET" = cur?.op ?? (step === 3 ? "GET" : "PUT");
  const isSaved = cur?.saved ?? step >= 1;
  const isCopied3 = cur?.copied3 ?? step >= 2;
  const isBDead = cur?.bDead ?? step >= 3;
  const readCount = cur?.readCount ?? (step >= 3 ? 1 : 0);

  const activeKv = INTRO_KEYS[keyIdx];
  const focusCluster = step === 2 || step === 3;

  const pickKey = (i: number) => {
    setKeyIdx(i);
    setOverride({
      at: step,
      op: activeOp,
      saved: step >= 1,
      copied3: step >= 2,
      bDead: step >= 3,
      readCount: step >= 3 ? Math.max(1, readCount) : 0,
    });
  };

  const handlePut = () => {
    if (step === 0) {
      setOverride({ at: 1, op: "PUT", saved: true, copied3: false, bDead: false, readCount: 0 });
      onPick?.(1);
    } else if (step === 1) {
      setOverride({ at: 2, op: "PUT", saved: true, copied3: true, bDead: false, readCount: 0 });
      onPick?.(2);
    } else {
      setOverride({ at: step, op: "PUT", saved: true, copied3: true, bDead: isBDead, readCount });
    }
  };

  const handleGet = () => {
    setOverride({
      at: step,
      op: "GET",
      saved: step >= 1 || isSaved,
      copied3: step >= 2 || isCopied3,
      bDead: isBDead,
      readCount: readCount + 1,
    });
  };

  const handleToggleNodeB = () => {
    const nextDead = !isBDead;
    if (nextDead && step < 3) {
      setOverride({ at: 3, op: "GET", saved: true, copied3: true, bDead: true, readCount: Math.max(1, readCount) });
      onPick?.(3);
    } else {
      setOverride({
        at: step,
        op: nextDead ? "GET" : activeOp,
        saved: true,
        copied3: true,
        bDead: nextDead,
        readCount: nextDead ? Math.max(1, readCount) : readCount,
      });
    }
  };

  const cliCommand =
    activeOp === "GET"
      ? `GET ${activeKv.key}`
      : `PUT ${activeKv.key} "${activeKv.val}"`;

  const cliReply =
    step === 0
      ? `✕ Error: Locker A offline — cannot reach "${activeKv.key}"`
      : activeOp === "GET"
        ? isBDead
          ? `← "${activeKv.val}" · 4 ms (read from Locker A & C ✓)`
          : isCopied3
            ? `← "${activeKv.val}" · 3 ms (3 healthy copies ✓)`
            : `← "${activeKv.val}" · 3 ms (read from Locker A)`
        : isBDead
          ? `✓ Saved to Locker A & C (2/3 live copies)`
          : isCopied3
            ? `✓ Copied to Locker A, B & C (3/3 safe!)`
            : `✓ Saved in Locker A (1 copy so far)`;

  const showFanoutCubes = isCopied3 && activeOp === "PUT" && !isBDead;
  const showSingleWriteCube = step === 1 && activeOp === "PUT" && !isCopied3;
  const showSurvivingWriteCubes = isCopied3 && activeOp === "PUT" && isBDead;
  const showReadReplyCubes = step >= 1 && activeOp === "GET";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how an app saves tiny <b>key → value</b> pairs into <b>3 storage lockers</b>: pick a sample key, send <b>PUT</b> or <b>GET</b>, and watch reads still succeed even when <b>Node B goes down</b>!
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

        <div className={s.kvDemoGrid}>
          {/* LEFT: Developer App / Mini CLI Request Card */}
          <div
            className={s.devAppCard}
            data-focus={!focusCluster}
            data-point-now={!focusCluster ? "" : undefined}
            data-point-under={!focusCluster ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step)}
          >
            <div className={s.devCardHeader}>
              <div className={s.devBrand}>
                <span className={s.devCubeDot} style={{ background: activeKv.fill, borderColor: activeKv.stroke }} aria-hidden="true" />
                <span>App · Mini CLI</span>
              </div>
              <span
                className={s.rolePill}
                data-tone={step === 0 ? "bad" : isBDead ? "online" : isCopied3 ? "online" : "ping"}
              >
                {step === 0 ? "App offline" : isBDead ? "2/3 Alive ✓" : isCopied3 ? "3× Synced" : "1 Copy"}
              </span>
            </div>

            <div className={s.devCardBody}>
              {/* Sample Key Picker */}
              <div className={s.keyPickerGroup}>
                <span className={s.presetLabel}>Pick a sample key:</span>
                <div className={s.keyChipRow}>
                  {INTRO_KEYS.map((it, i) => (
                    <button
                      key={it.key}
                      type="button"
                      className={s.keyChip}
                      aria-pressed={keyIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickKey(i);
                      }}
                    >
                      <i className={s.keyChipSwatch} style={{ background: it.fill, borderColor: it.stroke }} aria-hidden="true" />
                      <span>{it.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mini CLI Request / Response Box */}
              <div className={s.cliBox} data-bad={step === 0}>
                <div className={s.cliTopBar}>
                  <span className={s.cliPromptLabel}>Live Request</span>
                  <div className={s.opToggleRow}>
                    <button
                      type="button"
                      className={s.opBtn}
                      data-op="put"
                      aria-pressed={activeOp === "PUT"}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePut();
                      }}
                    >
                      PUT
                    </button>
                    <button
                      type="button"
                      className={s.opBtn}
                      data-op="get"
                      aria-pressed={activeOp === "GET"}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGet();
                      }}
                    >
                      GET
                    </button>
                  </div>
                </div>

                <div className={s.cliCmdLine}>
                  <span className={s.cliCaret} aria-hidden="true">&gt;</span>
                  <code>{cliCommand}</code>
                </div>

                <div className={s.cliReplyLine} data-tone={step === 0 ? "bad" : "ok"}>
                  {cliReply}
                </div>
              </div>

              {/* Contextual Step Status & Primary Action */}
              {step === 0 && (
                <div className={s.devStatusCard} data-tone="bad">
                  <b>⚠ 1 single locker crashed!</b>
                  <span>
                    Your app cannot read <code>{activeKv.key}</code> because there is no backup copy anywhere.
                  </span>
                </div>
              )}

              {step === 1 && (
                <div className={s.devStatusCard} data-tone="warn">
                  <b>✓ Key saved in Locker A</b>
                  <span>
                    Fast lookup by label (<code>{activeKv.key} → &quot;{activeKv.val}&quot;</code>), but still only 1 copy!
                  </span>
                </div>
              )}

              {step === 2 && (
                <div className={s.devStatusCard} data-tone="ok">
                  <b>✓ Fan-out saved to 3 lockers!</b>
                  <span>
                    One <code>PUT</code> copies your colored data cube into Locker A, Locker B &amp; Locker C at once.
                  </span>
                </div>
              )}

              {step === 3 && (
                <div className={s.devStatusCard} data-tone="ok">
                  <b>✓ Node B down — app stays online!</b>
                  <span>
                    Reads succeed from Locker A &amp; C in 4 ms with zero hiccups (Reads: {readCount}).
                  </span>
                </div>
              )}

              <div className={s.devActionRow}>
                {step === 0 && (
                  <button
                    type="button"
                    className={s.primaryActionBtn}
                    data-tone="warn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePut();
                    }}
                  >
                    Run PUT {activeKv.key} →
                  </button>
                )}
                {step === 1 && (
                  <button
                    type="button"
                    className={s.primaryActionBtn}
                    data-tone="ok"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePut();
                    }}
                  >
                    Copy to 3 Lockers →
                  </button>
                )}
                {step === 2 && (
                  <button
                    type="button"
                    className={s.primaryActionBtn}
                    data-tone="bad"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleNodeB();
                    }}
                  >
                    Crash Node B →
                  </button>
                )}
                {step === 3 && (
                  <>
                    <button
                      type="button"
                      className={s.primaryActionBtn}
                      data-tone="client"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGet();
                      }}
                    >
                      GET {activeKv.key} →
                    </button>
                    <button
                      type="button"
                      className={s.secondaryActionBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleNodeB();
                      }}
                    >
                      {isBDead ? "Revive Node B" : "Crash Node B"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE: LIVE SYNC BRIDGE */}
          <div className={s.syncBridge} aria-hidden="true">
            <span
              className={s.signalLabel}
              data-tone={step === 0 ? "pain" : showReadReplyCubes ? "read" : isCopied3 ? "sync" : "write"}
            >
              {step === 0 ? "Blocked" : showReadReplyCubes ? "← GET" : isCopied3 ? "3× PUT" : "PUT →"}
            </span>
            <svg width="54" height="38" viewBox="0 0 54 38">
              {step === 0 ? (
                <>
                  <path d="M 4 19 L 21 19" stroke="#c96f62" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
                  <path d="M 33 19 L 50 19" stroke="#c96f62" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
                  <circle cx="27" cy="19" r="7" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="27" y="22.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#a8402f">✕</text>
                </>
              ) : (
                <>
                  <path
                    d="M 4 19 L 50 19"
                    stroke={showReadReplyCubes ? "#1e3568" : isCopied3 ? "#244019" : "#b7852b"}
                    strokeWidth="2.2"
                    strokeDasharray="4 3"
                    fill="none"
                  />
                  {isCopied3 && activeOp === "PUT" && (
                    <>
                      <path d="M 4 19 Q 27 8 50 8" stroke="#244019" strokeWidth="1.5" strokeDasharray="3 3" fill="none" opacity="0.65" />
                      <path d="M 4 19 Q 27 30 50 30" stroke="#244019" strokeWidth="1.5" strokeDasharray="3 3" fill="none" opacity="0.65" />
                    </>
                  )}
                  <rect width="10" height="8" rx="2.5" x="-5" y="-4" fill={activeKv.fill} stroke={activeKv.stroke} strokeWidth="1.5">
                    <animateMotion
                      dur="1.35s"
                      repeatCount="indefinite"
                      path={showReadReplyCubes ? "M 50 19 L 4 19" : "M 4 19 L 50 19"}
                    />
                  </rect>
                </>
              )}
            </svg>
            <span className={s.signalLabel}>
              {step === 0 ? "0/1 Up" : isBDead ? "4 ms" : isCopied3 ? "3 Copies" : "1 Copy"}
            </span>
          </div>

          {/* RIGHT: 3-LOCKER STORAGE CLUSTER SVG CARD */}
          <div
            className={s.clusterCard}
            data-focus={focusCluster}
            data-point-now={focusCluster ? "" : undefined}
            data-point-under={focusCluster ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.devCardHeader}>
              <div className={s.devBrand}>
                <span>3-Locker Storage Cluster</span>
              </div>
              <span
                className={s.rolePill}
                data-tone={step === 0 ? "bad" : isBDead ? "ping" : isCopied3 ? "online" : "ping"}
              >
                {step === 0 ? "Locker A Down" : isBDead ? "Node B down!" : isCopied3 ? "3/3 Healthy" : "1/3 Used"}
              </span>
            </div>

            <div className={s.clusterBody}>
              <svg
                className={s.clusterSvg}
                viewBox="0 0 290 194"
                role="img"
                aria-label="3-Locker storage cluster showing Locker A, Locker B, and Locker C with animated data cubes"
              >
                {/* Soft drafting backdrop */}
                <rect x="0" y="0" width="290" height="194" rx="12" fill="#fbf9f5" />

                {/* Left Entry Hub */}
                <g transform="translate(26, 97)">
                  <rect x="-18" y="-20" width="36" height="40" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="0" y="-3" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1e3568">Entry</text>
                  <text x="0" y="8" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#1e3568">Door</text>
                </g>

                {/* Connecting Bus Lines from Entry Door to Locker A, B, C */}
                {/* Wire to Locker A */}
                <path
                  d="M 44 97 C 66 97, 68 34, 96 34"
                  fill="none"
                  stroke={step === 0 ? "#c96f62" : "#1e3568"}
                  strokeWidth="2"
                  strokeDasharray={step === 0 ? "4 3" : isSaved ? "none" : "4 3"}
                  opacity={step === 0 ? 0.75 : 0.9}
                />
                {/* Wire to Locker B */}
                <path
                  d="M 44 97 L 96 97"
                  fill="none"
                  stroke={isBDead ? "#a8402f" : isCopied3 ? "#b7852b" : "#cfc4b4"}
                  strokeWidth="2"
                  strokeDasharray={isBDead || !isCopied3 ? "4 3" : "none"}
                  opacity={isBDead ? 0.85 : isCopied3 ? 0.9 : 0.65}
                />
                {/* Wire to Locker C */}
                <path
                  d="M 44 97 C 66 97, 68 160, 96 160"
                  fill="none"
                  stroke={isCopied3 ? "#244019" : "#cfc4b4"}
                  strokeWidth="2"
                  strokeDasharray={isCopied3 ? "none" : "4 3"}
                  opacity={isCopied3 ? 0.9 : 0.65}
                />

                {/* Animated Colored Data Cubes Flying into Lockers (PUT) */}
                {showSingleWriteCube && (
                  <g>
                    <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 44 97 C 66 97, 68 34, 96 34" />
                  </g>
                )}

                {showFanoutCubes && (
                  <>
                    <g>
                      <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                      <animateMotion dur="1.55s" repeatCount="indefinite" path="M 44 97 C 66 97, 68 34, 96 34" />
                    </g>
                    <g>
                      <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                      <animateMotion dur="1.55s" begin="0.18s" repeatCount="indefinite" path="M 44 97 L 96 97" />
                    </g>
                    <g>
                      <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                      <animateMotion dur="1.55s" begin="0.34s" repeatCount="indefinite" path="M 44 97 C 66 97, 68 160, 96 160" />
                    </g>
                  </>
                )}

                {showSurvivingWriteCubes && (
                  <>
                    <g>
                      <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                      <animateMotion dur="1.55s" repeatCount="indefinite" path="M 44 97 C 66 97, 68 34, 96 34" />
                    </g>
                    <g>
                      <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                      <animateMotion dur="1.55s" begin="0.22s" repeatCount="indefinite" path="M 44 97 C 66 97, 68 160, 96 160" />
                    </g>
                  </>
                )}

                {/* Animated Reply Cubes Flying Back from Surviving Lockers (GET) */}
                {showReadReplyCubes && (
                  <>
                    <g>
                      <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                      <animateMotion dur="1.5s" repeatCount="indefinite" path="M 96 34 C 68 34, 66 97, 44 97" />
                    </g>
                    {isCopied3 && (
                      <g>
                        <DataCubeGlyph fill={activeKv.fill} stroke={activeKv.stroke} />
                        <animateMotion dur="1.5s" begin="0.3s" repeatCount="indefinite" path="M 96 160 C 68 160, 66 97, 44 97" />
                      </g>
                    )}
                  </>
                )}

                {/* LOCKER A */}
                <g transform="translate(98, 10)">
                  <rect
                    x="0"
                    y="0"
                    width="180"
                    height="48"
                    rx="11"
                    fill={step === 0 ? "#fce0dc" : "#dfebf9"}
                    stroke={step === 0 ? "#a8402f" : "#1e3568"}
                    strokeWidth="1.9"
                    strokeDasharray={step === 0 ? "5 3" : "none"}
                  />
                  {/* Locker handle & vents */}
                  <rect x="9" y="13" width="6" height="22" rx="3" fill="#fff" stroke={step === 0 ? "#a8402f" : "#1e3568"} strokeWidth="1.2" />
                  <text x="24" y="18" fontSize="10.2" fontWeight="900" fill={step === 0 ? "#7c271b" : "#1e3568"}>
                    Locker A
                  </text>
                  <rect
                    x="114"
                    y="7"
                    width="58"
                    height="15"
                    rx="7.5"
                    fill={step === 0 ? "#a8402f" : "#e2f2d7"}
                    stroke={step === 0 ? "#7c271b" : "#244019"}
                    strokeWidth="1"
                  />
                  <text x="143" y="17.2" textAnchor="middle" fontSize="7.8" fontWeight="800" fill={step === 0 ? "#fff" : "#244019"}>
                    {step === 0 ? "✕ CRASHED" : "● SAVED"}
                  </text>
                  <rect x="24" y="25" width="148" height="16" rx="5" fill="#fff" stroke={step === 0 ? "#e09a8e" : "#9bbbe8"} strokeWidth="1" />
                  <text x="30" y="36" fontSize="8.8" fontWeight="800" fontFamily="ui-monospace, Menlo, monospace" fill={step === 0 ? "#a8402f" : "#2a2622"}>
                    {step === 0 ? "Offline · data unreachable" : `${activeKv.key} → "${activeKv.val}"`}
                  </text>
                </g>

                {/* LOCKER B (clickable to crash/revive) */}
                <g
                  transform="translate(98, 73)"
                  style={{ cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleNodeB();
                  }}
                >
                  <rect
                    x="0"
                    y="0"
                    width="180"
                    height="48"
                    rx="11"
                    fill={isBDead ? "#fce0dc" : isCopied3 ? "#fff3d6" : "#f5f1ea"}
                    stroke={isBDead ? "#a8402f" : isCopied3 ? "#b7852b" : "#cfc4b4"}
                    strokeWidth="1.9"
                    strokeDasharray={isBDead || !isCopied3 ? "5 3" : "none"}
                  />
                  <rect x="9" y="13" width="6" height="22" rx="3" fill="#fff" stroke={isBDead ? "#a8402f" : isCopied3 ? "#b7852b" : "#b8ae9f"} strokeWidth="1.2" />
                  <text x="24" y="18" fontSize="10.2" fontWeight="900" fill={isBDead ? "#7c271b" : isCopied3 ? "#6b4910" : "#7c7369"}>
                    Locker B
                  </text>
                  <rect
                    x="104"
                    y="7"
                    width="68"
                    height="15"
                    rx="7.5"
                    fill={isBDead ? "#a8402f" : isCopied3 ? "#e2f2d7" : "#ebe5dc"}
                    stroke={isBDead ? "#7c271b" : isCopied3 ? "#244019" : "#cfc4b4"}
                    strokeWidth="1"
                  />
                  <text x="138" y="17.2" textAnchor="middle" fontSize="7.6" fontWeight="800" fill={isBDead ? "#fff" : isCopied3 ? "#244019" : "#6f665c"}>
                    {isBDead ? "✕ Node B down!" : isCopied3 ? "● COPY 2" : "○ EMPTY"}
                  </text>
                  <rect x="24" y="25" width="148" height="16" rx="5" fill="#fff" stroke={isBDead ? "#e09a8e" : isCopied3 ? "#e2c179" : "#dfd7cb"} strokeWidth="1" />
                  <text x="30" y="36" fontSize="8.8" fontWeight="800" fontFamily="ui-monospace, Menlo, monospace" fill={isBDead ? "#a8402f" : isCopied3 ? "#2a2622" : "#8b8176"}>
                    {isBDead ? "Power cut · unreachable" : isCopied3 ? `${activeKv.key} → "${activeKv.val}"` : step === 0 ? "Not added yet" : "Waiting for copy..."}
                  </text>
                </g>

                {/* LOCKER C */}
                <g transform="translate(98, 136)">
                  <rect
                    x="0"
                    y="0"
                    width="180"
                    height="48"
                    rx="11"
                    fill={isCopied3 ? "#e2f2d7" : "#f5f1ea"}
                    stroke={isCopied3 ? "#244019" : "#cfc4b4"}
                    strokeWidth="1.9"
                    strokeDasharray={!isCopied3 ? "5 3" : "none"}
                  />
                  <rect x="9" y="13" width="6" height="22" rx="3" fill="#fff" stroke={isCopied3 ? "#244019" : "#b8ae9f"} strokeWidth="1.2" />
                  <text x="24" y="18" fontSize="10.2" fontWeight="900" fill={isCopied3 ? "#244019" : "#7c7369"}>
                    Locker C
                  </text>
                  <rect
                    x="114"
                    y="7"
                    width="58"
                    height="15"
                    rx="7.5"
                    fill={isCopied3 ? "#e2f2d7" : "#ebe5dc"}
                    stroke={isCopied3 ? "#244019" : "#cfc4b4"}
                    strokeWidth="1"
                  />
                  <text x="143" y="17.2" textAnchor="middle" fontSize="7.8" fontWeight="800" fill={isCopied3 ? "#244019" : "#6f665c"}>
                    {isCopied3 ? "● COPY 3" : "○ EMPTY"}
                  </text>
                  <rect x="24" y="25" width="148" height="16" rx="5" fill="#fff" stroke={isCopied3 ? "#9ec57f" : "#dfd7cb"} strokeWidth="1" />
                  <text x="30" y="36" fontSize="8.8" fontWeight="800" fontFamily="ui-monospace, Menlo, monospace" fill={isCopied3 ? "#2a2622" : "#8b8176"}>
                    {isCopied3 ? `${activeKv.key} → "${activeKv.val}"` : step === 0 ? "Not added yet" : "Waiting for copy..."}
                  </text>
                </g>

                {/* Red X indicator on dead Locker B wire */}
                {isBDead && (
                  <g transform="translate(70, 97)">
                    <circle r="7.5" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                    <text x="0" y="3.2" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#a8402f">✕</text>
                  </g>
                )}
              </svg>

              <div className={s.clusterNote} data-tone={step === 0 ? "bad" : isBDead ? "ok" : isCopied3 ? "ok" : "warn"}>
                {step === 0
                  ? "⚠ Only 1 locker holds your data — if it crashes, the whole app stops."
                  : step === 1
                    ? `Saved ${activeKv.key} in Locker A. Next, copy it to Locker B & C for safety!`
                    : isBDead
                      ? `✓ Node B down! Locker A & C still serve "${activeKv.val}" instantly.`
                      : `✓ 3/3 copies live! Click Locker B above or "Crash Node B" to test a failure.`}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Never goes down</span>
              <span className={s.introBenefitPill}>Super fast lookups</span>
              <span className={s.introBenefitPill}>Easy to grow</span>
              <span className={s.introBenefitPill}>Auto-recovers</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>DynamoDB</span>
              <span className={s.introAppPill}>Cassandra</span>
              <span className={s.introAppPill}>Riak</span>
              <span className={s.introAppPill}>Redis Cluster</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full everyday story! Ready to see how engineers split &amp; copy keys at scale?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — TWO CORE PILLARS: CONSISTENT HASHING vs QUORUM COPIES (moments: 2)
 * ========================================================================== */

const DYNAMO_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Consistent Hashing (Split)",
    icon: "/icons/dynamo/hash-ring.jpg",
    badge: "Partition Ring",
    meta: "Place keys and servers on a 0..2^32 clock ring so adding a node only moves ~1/N of keys",
    heading: "Consistent Hashing (Split) — At a glance",
    tag: "Horizontal Scale · Vnodes",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like seating friends around a circular table: each person owns the snacks clockwise to their left — when a new friend sits down, only one neighbor slides a few plates over.",
      },
      {
        label: "What happens",
        text: "Hash every key (e.g., hash(user:42)) onto a circular ring and walk clockwise to the first storage server. No central lookup table is needed!",
      },
      {
        label: "Virtual Nodes (Vnodes)",
        text: "Give each physical machine ~100–200 virtual positions around the ring so hot keys spread evenly and stronger servers can take a bigger share.",
      },
      {
        label: "Core guarantee",
        text: "Unlike naive hash(key) % N (which reshuffles ~90% of keys on resize), adding or removing 1 node moves only ~1/N of data.",
      },
    ],
    pro: "Scales horizontally from 3 servers to 1,000+ servers with minimal data movement and zero single master bottleneck.",
    con: "Range queries (like ORDER BY created_at) are slow because hashing scatters neighboring keys all around the ring.",
  },
  {
    id: "server" as const,
    title: "2 · Quorum Copies (Survive Crash)",
    icon: "/icons/dynamo/quorum-nodes.jpg",
    badge: "N=3 · W+R>N",
    meta: "Copy every key to N=3 clockwise nodes and tune W (Write) and R (Read) votes to balance speed vs freshness",
    heading: "Quorum Copies (Survive Crash) — At a glance",
    tag: "Leaderless · High Availability",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like telling 3 teammates a meeting time: if at least 2 write it down (W=2) and you later ask any 2 teammates (R=2), at least 1 person is guaranteed to know the latest time!",
      },
      {
        label: "What happens",
        text: "Any server acts as Coordinator, sends the write to the top N=3 clockwise replicas in parallel, and succeeds as soon as W nodes acknowledge.",
      },
      {
        label: "The Quorum Rule (W + R > N)",
        text: "With N=3, setting W=2 and R=2 guarantees the read set and write set overlap by at least 1 node — delivering strong read-after-write consistency.",
      },
      {
        label: "Tunable Speed vs Freshness",
        text: "Need ultra-fast writes? Set W=1, R=3. Need ultra-fast reads? Set W=3, R=1. Want balanced fault tolerance? Pick W=2, R=2.",
      },
    ],
    pro: "Zero single point of failure — leaderless peer-to-peer design stays writable and readable even when a server or rack fails.",
    con: "Concurrent writes during a network split can create sibling versions that require LWW (Last Write Wins) or Vector Clocks to merge.",
  },
] as const;

export function DynamoPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DYNAMO_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DYNAMO_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the two foundational pillars of an Amazon Dynamo-style KV (Key-Value) Store: <b>Consistent Hashing</b> to split petabytes across machines, and <b>Quorum Replication</b> to survive crashes without a single leader.
        </span>
      </div>

      <div className={s.grid2}>
        {DYNAMO_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Consistent hashing flow: Key user:42 is hashed onto the ring and walks clockwise to owning Node A">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 214 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 366 59 L 430 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 556 59 L 588 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 214 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 366 59 L 430 59" />
              </circle>

              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Key: user:42</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">PUT / GET request</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">O(1) key lookup</text>

              <rect x="214" y="18" width="152" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="290" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Hash Ring (0..2^32)</text>
              <text x="290" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">hash(user:42) → 48°</text>
              <text x="290" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Walk clockwise ↻</text>

              <rect x="430" y="22" width="126" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="493" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Node A (Vnode)</text>
              <text x="493" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Owns 0°–120° slice</text>
              <text x="493" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Only ~1/N moves</text>

              <rect x="588" y="26" width="80" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="628" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Balanced</text>
              <text x="628" y="71" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">100+ Vnodes</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Quorum replication flow: Coordinator fans out to Nodes A, B, and C, succeeding when W=2 acknowledgments arrive">
              {/* Wires painted BEFORE nodes */}
              <path d="M 154 59 L 214 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 366 42 L 424 24" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 366 59 L 424 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 366 76 L 424 94" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.1s" path="M 366 42 L 424 24" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.55s" path="M 366 59 L 424 59" />
              </circle>

              <rect x="14" y="22" width="140" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="84" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Client Write</text>
              <text x="84" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">PUT(user:42, &quot;Maya&quot;)</text>
              <text x="84" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">N=3 · W=2 · R=2</text>

              <rect x="214" y="22" width="152" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="290" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Coordinator</text>
              <text x="290" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Fan-out to 3 replicas</text>
              <text x="290" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Wait for W=2 ACKs ✓</text>

              <rect x="424" y="8" width="242" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="438" y="27" fontSize="10" fontWeight="800" fill="#244019">Node A · ACK #1 (~3 ms) ✓</text>

              <rect x="424" y="44" width="242" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="438" y="63" fontSize="10" fontWeight="800" fill="#244019">Node B · ACK #2 (~4 ms) → QUORUM ✓</text>

              <rect x="424" y="80" width="242" height="30" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" strokeDasharray="4 3" />
              <text x="438" y="99" fontSize="9.8" fontWeight="800" fill="#7c271b">Node C · Slow / Down (caught up async)</text>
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
 * 3. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & CORE RULES (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "AP + Tunable Quorum",
    tone: "info" as const,
    note: "Start every Dynamo KV (Key-Value) Store interview with scope: simple put(key, value) and get(key) APIs, small values (< 10 KB), < 10 ms p99 latency, 99.99% availability, automatic horizontal scaling, and tunable consistency via N, W, R.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 100K Ops/s",
    state: "60K Reads · 40K Writes",
    tone: "ok" as const,
    note: "Target 100,000 operations/sec (~60K reads/sec + ~40K writes/sec) across 10 TB (Terabytes) of raw data. A single disk node handles ~5K–10K ops/sec, so we need a horizontal cluster of ~20–30 storage nodes with headroom for 3× traffic spikes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Replication N=3",
    state: "30 TB Raw Storage",
    tone: "db" as const,
    note: "Setting Replication Factor N=3 means every 10 TB of logical data takes 30 TB on disk across 3 distinct racks or Availability Zones (AZs). Even if an entire rack loses power, 2 healthy copies remain online immediately!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · W + R > N Rule",
    state: "Guaranteed Overlap",
    tone: "warn" as const,
    note: "The golden Quorum equation: whenever W (Write quorum) + R (Read quorum) > N (Replicas), the read set and write set MUST share at least 1 node holding the newest write. With N=3, W=2, R=2 → 2 + 2 = 4 > 3!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Virtual Nodes",
    state: "150 Vnodes / Server",
    tone: "cache" as const,
    note: "Placing only 1 point per server on the hash ring causes lopsided 3× hotspots. Assigning 100–200 Virtual Nodes (Vnodes) per physical server shrinks data skew to under 5% and lets a dead node's load spread evenly across ALL remaining servers!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Disk Engine",
    state: "LSM Tree + WAL",
    tone: "ok" as const,
    note: "How does each node absorb 40K+ writes/sec? An LSM (Log-Structured Merge) Tree! Writes append sequentially to a WAL (Write-Ahead Log) + in-memory MemTable (~0.2 ms), flush to immutable SSTables (Sorted String Tables), and use Bloom Filters to skip missing files on reads.",
    anchor: { x: 340, y: 254 },
  },
];

export function DynamoSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 || idx === 5 ? "server" : idx === 2 ? "db" : idx === 3 ? "warn" : "cache";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Size the Dynamo KV (Key-Value) Store in 60 seconds: 100K ops/sec, N=3 replication (30 TB raw), the <b>W + R &gt; N</b> quorum formula, 150 Virtual Nodes per host, and an LSM (Log-Structured Merge) Tree storage engine.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, Quorum Math &amp; LSM Disk Engine</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Dynamo capacity sizing, quorum rule W+R>N, virtual nodes distribution, and LSM Tree write path">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Core API &amp; Scope</text>
                  {[
                    { t: "1. put(key, value)", d: "Insert or update value (< 10 KB payload)" },
                    { t: "2. get(key)", d: "Return value + version context in < 10 ms" },
                    { t: "3. delete(key)", d: "Write tombstone marker, compact later" },
                    { t: "4. Tunable Quorum", d: "Per-request N, W, R consistency control" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="36" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="48" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#1e3568">{row.t}</text>
                      <text x="48" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}

                  <rect x="350" y="18" width="310" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="505" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#244019">Non-Functional Goals (SLAs)</text>
                  {[
                    { t: "Always Writable (AP)", d: "99.99% uptime even during node crashes" },
                    { t: "Sub-10 ms Latency", d: "Single-hop routing + LSM sequential I/O" },
                    { t: "Zero Single Leader", d: "Peer-to-peer ring — any node coordinates" },
                    { t: "Auto Self-Healing", d: "Hinted Handoff + Merkle anti-entropy sync" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 100K OPS/S */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Throughput Budget: 100,000 Ops/sec Across the Cluster</text>

                  <text x="40" y="84" fontSize="11" fontWeight="800" fill="#244019">Reads (get)</text>
                  <rect x="176" y="66" width="460" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="406" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">
                    60,000 reads/sec (60%) — Bloom Filter + RAM Page Cache
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 186 80 L 626 80" />
                  </circle>

                  <text x="40" y="136" fontSize="11" fontWeight="800" fill="#1e3568">Writes (put)</text>
                  <rect x="176" y="118" width="460" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="118" width="308" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="330" y="136" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">
                    40,000 writes/sec (40%) × N=3 = 120K node writes/s
                  </text>

                  <rect x="40" y="170" width="290" height="62" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="193" fontSize="10.6" fontWeight="800" fill="#6b4910">Per-Node Capacity</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">~8K–10K ops/sec per SSD node → ~24–30 nodes</text>

                  <rect x="350" y="170" width="290" height="62" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="364" y="193" fontSize="10.6" fontWeight="800" fill="#4f3285">Network Bandwidth</text>
                  <text x="364" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">100K ops × ~2 KB avg ≈ ~200 MB/s cluster-wide</text>
                </>
              )}

              {/* STEP 3: REPLICATION N=3 */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Storage &amp; Durability Math: N = 3 Copies Across 3 Racks</text>

                  <rect x="40" y="62" width="166" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="123" y="86" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">10 TB Logical</text>
                  <text x="123" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">~5B keys × ~2 KB</text>

                  <text x="226" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="246" y="62" width="166" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="329" y="86" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">N = 3 Replicas</text>
                  <text x="329" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">3 separate racks/AZs</text>

                  <text x="432" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="452" y="62" width="188" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="546" y="86" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#4f3285">30 TB Raw SSD</text>
                  <text x="546" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">~1.5 TB per node ✓</text>

                  <text x="40" y="150" fontSize="10.4" fontWeight="800" fill="#2a2622">Rack-Aware Preference List (never put 2 copies on the same rack!):</text>
                  {[
                    { t: "Copy 1 · Zone A", d: "Primary clockwise node", c: "#dfebf9", s: "#1e3568" },
                    { t: "Copy 2 · Zone B", d: "Next distinct rack node", c: "#fff3d6", s: "#b7852b" },
                    { t: "Copy 3 · Zone C", d: "Third distinct rack node", c: "#e2f2d7", s: "#244019" },
                  ].map((r, ri) => (
                    <g key={r.t}>
                      <rect x={40 + ri * 206} y="164" width="190" height="68" rx="12" fill={r.c} stroke={r.s} strokeWidth="1.7" />
                      <text x={135 + ri * 206} y="191" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={r.s}>{r.t}</text>
                      <text x={135 + ri * 206} y="212" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">{r.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: W + R > N RULE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="44" textAnchor="middle" fontSize="13" fontWeight="900" fill="#6b4910">
                    The Quorum Overlap Rule: W + R &gt; N Guarantees Strong Reads!
                  </text>

                  {/* 3 Replica circles with overlapping Write & Read brackets */}
                  <rect x="44" y="64" width="388" height="86" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" fillOpacity="0.45" />
                  <text x="60" y="82" fontSize="9.8" fontWeight="800" fill="#1e3568">Write Set (W = 2): writes v2</text>

                  <rect x="248" y="84" width="388" height="86" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" fillOpacity="0.55" />
                  <text x="620" y="162" textAnchor="end" fontSize="9.8" fontWeight="800" fill="#244019">Read Set (R = 2): reads latest v2</text>

                  {[
                    { name: "Node A", ver: "v2 ✓", x: 132, fill: "#dfebf9", stroke: "#1e3568" },
                    { name: "Node B", ver: "OVERLAP · v2 ★", x: 340, fill: "#fff3d6", stroke: "#b7852b" },
                    { name: "Node C", ver: "v1 (stale)", x: 548, fill: "#f2eaf9", stroke: "#4f3285" },
                  ].map((n) => (
                    <g key={n.name}>
                      <rect x={n.x - 74} y="92" width="148" height="50" rx="12" fill={n.fill} stroke={n.stroke} strokeWidth="2" />
                      <text x={n.x} y="113" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={n.stroke}>{n.name}</text>
                      <text x={n.x} y="131" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">{n.ver}</text>
                    </g>
                  ))}

                  <rect x="44" y="186" width="592" height="48" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="206" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">
                    N=3, W=2, R=2 → 2 + 2 &gt; 3 (Balanced) · W=1, R=3 (Fast Writes) · W=3, R=1 (Fast Reads)
                  </text>
                  <text x="340" y="223" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Coordinator compares version numbers from R=2 nodes and returns the newer v2 immediately!
                  </text>
                </>
              )}

              {/* STEP 5: VIRTUAL NODES */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="308" height="232" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="174" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">Without Vnodes (1 Point / Host)</text>
                  <circle cx="174" cy="134" r="64" fill="#fff" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" />
                  <circle cx="174" cy="70" r="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="174" y="74" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">A</text>
                  <circle cx="228" cy="100" r="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="228" y="104" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">B</text>
                  <circle cx="234" cy="154" r="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="234" y="158" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">C</text>
                  <text x="174" y="138" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">Node A owns 72%!</text>
                  <text x="174" y="224" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">Huge hotspots + crash overwhelms 1 neighbor</text>

                  <rect x="352" y="18" width="308" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="506" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">With 150 Vnodes / Host ✓</text>
                  <circle cx="506" cy="134" r="64" fill="#fff" stroke="#244019" strokeWidth="2" />
                  {[
                    { ang: -90, l: "A1", c: "#dfebf9", s: "#1e3568" },
                    { ang: -45, l: "B1", c: "#fff3d6", s: "#b7852b" },
                    { ang: 0, l: "C1", c: "#e2f2d7", s: "#244019" },
                    { ang: 45, l: "A2", c: "#dfebf9", s: "#1e3568" },
                    { ang: 90, l: "B2", c: "#fff3d6", s: "#b7852b" },
                    { ang: 135, l: "C2", c: "#e2f2d7", s: "#244019" },
                    { ang: 180, l: "A3", c: "#dfebf9", s: "#1e3568" },
                    { ang: 225, l: "B3", c: "#fff3d6", s: "#b7852b" },
                  ].map((pt) => {
                    const rad = (pt.ang * Math.PI) / 180;
                    const cx = 506 + Math.cos(rad) * 64;
                    const cy = 134 + Math.sin(rad) * 64;
                    return (
                      <g key={pt.l}>
                        <circle cx={cx} cy={cy} r="10.5" fill={pt.c} stroke={pt.s} strokeWidth="1.5" />
                        <text x={cx} y={cy + 3.2} textAnchor="middle" fontSize="7.6" fontWeight="800" fill={pt.s}>{pt.l}</text>
                      </g>
                    );
                  })}
                  <text x="506" y="138" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">&lt; 5% Skew ✓</text>
                  <text x="506" y="224" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Even slices + dead node load spreads to ALL hosts</text>
                </>
              )}

              {/* STEP 6: DISK ENGINE (LSM TREE) */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 152 104 L 210 104" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 382 104 L 444 104" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 152 104 L 210 104" />
                  </circle>
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.7s" path="M 382 104 L 444 104" />
                  </circle>

                  <rect x="18" y="42" width="134" height="124" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="85" y="72" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">1 · WAL</text>
                  <text x="85" y="92" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Write-Ahead Log</text>
                  <rect x="30" y="106" width="110" height="44" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="85" y="125" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">Append-only</text>
                  <text x="85" y="140" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Crash durable ✓</text>

                  <rect x="210" y="42" width="172" height="124" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="296" y="72" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">2 · MemTable (RAM)</text>
                  <text x="296" y="92" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Sorted Red-Black Tree</text>
                  <rect x="226" y="106" width="140" height="44" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="296" y="125" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">~0.2 ms write ✓</text>
                  <text x="296" y="140" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Flushes when full →</text>

                  <rect x="444" y="42" width="218" height="124" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="553" y="72" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">3 · SSTables + Bloom Filter</text>
                  <text x="553" y="92" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Immutable sorted files on SSD</text>
                  <rect x="460" y="106" width="186" height="44" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="553" y="125" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">Bloom Filter skips misses</text>
                  <text x="553" y="140" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Background compaction merges</text>

                  <rect x="90" y="196" width="500" height="46" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="216" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Why LSM Tree beats B-Tree for Dynamo: Zero random disk seeks on writes!
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    Used by Cassandra, RocksDB, ScyllaDB, and LevelDB to sustain 40K+ writes/sec per cluster
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Dynamo sizing steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Writes</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Reads / LSM</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />N=3 Storage</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />W + R &gt; N Quorum</span>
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
 * 4. STEP 4 — ARCHITECTURE EVOLUTION & SELF-HEALING (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Single Box",
    state: "SPOF · Breaks at 10K/s",
    tone: "bad" as const,
    badge: "1 Node · Fragile",
    badgeTone: "bad" as const,
    note: "Start with 1 KV (Key-Value) server: simple, fast, zero network hops — until disk fills up or the server crashes and takes the entire app offline (Single Point of Failure).",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "2 · Hash Ring",
    state: "Partitioned · Vnodes",
    tone: "info" as const,
    badge: "Consistent Hashing",
    badgeTone: "client" as const,
    note: "Place Nodes A, B, C, D on a Consistent Hashing ring with Virtual Nodes. Client hashes key user:42 and routes straight to the owning clockwise node — horizontal scaling with ~1/N rebalance cost!",
    anchor: { x: 458, y: 18 },
  },
  {
    pill: "3 · N=3 Replication",
    state: "3 Clockwise Copies",
    tone: "db" as const,
    badge: "N = 3 Replicas",
    badgeTone: "db" as const,
    note: "To survive crashes, the Coordinator replicates every write to the top N=3 clockwise distinct physical nodes (A, B, and C). Even if Node B crashes, A and C still hold the full key.",
    anchor: { x: 458, y: 18 },
  },
  {
    pill: "4 · Quorum Read/Write",
    state: "W=2 · R=2 · Read Repair",
    tone: "ok" as const,
    badge: "W + R > N ✓",
    badgeTone: "server" as const,
    note: "Reads query R=2 nodes in parallel and compare version numbers. If Node C returns a stale v1 while Node A returns v2, the Coordinator immediately returns v2 to the user and fires async Read Repair to heal Node C!",
    anchor: { x: 266, y: 18 },
  },
  {
    pill: "5 · Hinted Handoff",
    state: "Sloppy Quorum · Temp D",
    tone: "warn" as const,
    badge: "Node B Down → D",
    badgeTone: "warn" as const,
    note: "What if Node B is temporarily unreachable? With Sloppy Quorum + Hinted Handoff, the Coordinator writes to healthy neighbor Node D with a sticky hint ('deliver to B when back'). Writes stay 100% available, and D replays the key once B recovers!",
    anchor: { x: 458, y: 254 },
  },
  {
    pill: "6 · Anti-Entropy Merkle",
    state: "Background Tree Sync",
    tone: "ok" as const,
    badge: "Merkle Trees ✓",
    badgeTone: "server" as const,
    note: "What if Node B was down for hours and missed hints? Replicas exchange Merkle Trees (hash trees of key ranges) in the background. Comparing root hashes spots mismatched subtrees in O(log K) and syncs ONLY the differing keys!",
    anchor: { x: 458, y: 254 },
  },
];

export function DynamoArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasRing = idx >= 1;
  const hasRep = idx >= 2;
  const hasQuorum = idx >= 3;
  const isHinted = idx === 4;
  const isMerkle = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Dynamo architecture step by step: Single Box → Consistent Hash Ring → N=3 Replication → Quorum + Read Repair → Hinted Handoff when a node drops → Merkle Tree Anti-Entropy sync.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Dynamo Ring: Client → Coordinator → Replicas A / B / C / D</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.badge}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated Dynamo architecture showing Client, Coordinator, and Hash Ring replicas A, B, C, and temporary D with Hinted Handoff and Merkle Tree sync">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 136 134 L 194 134" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 136 134 L 194 134" />
              </circle>

              {!hasRing ? (
                <>
                  <path d="M 332 134 L 414 134" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 332 134 L 414 134" />
                  </circle>
                </>
              ) : (
                <>
                  {/* Coordinator -> Ring Nodes */}
                  <path d="M 332 110 L 382 110 L 382 54 L 424 54" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path
                    d="M 332 134 L 424 134"
                    stroke={!hasRep ? "#d6cfc4" : isHinted ? "#a8402f" : "#b7852b"}
                    strokeWidth={hasRep ? "2.4" : "1.5"}
                    strokeDasharray={!hasRep || isHinted ? "5 4" : undefined}
                    fill="none"
                  />
                  <path
                    d="M 332 158 L 382 158 L 382 214 L 424 214"
                    stroke={hasRep ? "#4f3285" : "#d6cfc4"}
                    strokeWidth={hasRep ? "2.4" : "1.5"}
                    strokeDasharray={hasRep ? undefined : "4 4"}
                    fill="none"
                  />
                  {/* Hinted Handoff detour to Node D */}
                  {isHinted && (
                    <path d="M 382 158 L 382 246 L 560 246 L 560 214" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 3" fill="none" />
                  )}
                  {/* Merkle anti-entropy arc between A and C */}
                  {isMerkle && (
                    <path d="M 646 54 L 664 54 L 664 214 L 646 214" stroke="#244019" strokeWidth="2.4" strokeDasharray="4 3" fill="none" />
                  )}

                  {/* Animated packets */}
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.1s" path="M 332 110 L 382 110 L 382 54 L 424 54" />
                  </circle>
                  {hasRep && !isHinted && (
                    <circle r="4.1" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 332 134 L 424 134" />
                    </circle>
                  )}
                  {hasRep && (
                    <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 332 158 L 382 158 L 382 214 L 424 214" />
                    </circle>
                  )}
                  {isMerkle && (
                    <circle r="4.1" fill="#244019" stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="1.8s" repeatCount="indefinite" path="M 646 54 L 664 54 L 664 214 L 646 214" />
                    </circle>
                  )}
                </>
              )}

              {/* Client Box */}
              <rect x="16" y="88" width="120" height="92" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="76" y="120" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Client App</text>
              <text x="76" y="139" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">PUT / GET</text>
              <text x="76" y="157" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">user:42</text>

              {/* Coordinator / App Box */}
              <rect x="194" y="76" width="138" height="116" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
              <text x="263" y="106" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">
                {hasRing ? "Coordinator" : "App Server"}
              </text>
              <text x="263" y="125" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                {!hasRing
                  ? "Routes to 1 DB"
                  : hasQuorum
                    ? "W=2 · R=2 Quorum"
                    : "hash(user:42)"}
              </text>
              <rect x="208" y="138" width="110" height="38" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
              <text x="263" y="155" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">
                {isHinted
                  ? "Hinted Handoff"
                  : isMerkle
                    ? "Merkle Sync ✓"
                    : hasQuorum
                      ? "Read Repair ✓"
                      : hasRep
                        ? "Fan-out N=3"
                        : "Single hop"}
              </text>
              <text x="263" y="169" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#5b534a">
                {hasRing ? "Any peer node" : "No failover"}
              </text>

              {/* Right Side: Single Box OR 3 Ring Replicas */}
              {!hasRing ? (
                <g>
                  <rect x="414" y="66" width="234" height="136" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/storage/server-node.jpg" x="498" y="76" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
                  <text x="531" y="154" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Single KV Server</text>
                  <text x="531" y="172" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#7c271b">1 crash = 100% downtime!</text>
                  <text x="531" y="188" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Cannot scale past ~10K ops/s</text>
                </g>
              ) : (
                <>
                  {/* Node A */}
                  <rect x="424" y="22" width="222" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="438" y="45" fontSize="11.2" fontWeight="800" fill="#244019">Node A (Primary · 0°–120°)</text>
                  <text x="438" y="63" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    {isMerkle ? "Root hash: 9f4a ✓ (In sync)" : "user:42 → v2 \"Maya\" (ACK #1)"}
                  </text>

                  {/* Node B */}
                  <rect
                    x="424"
                    y="102"
                    width="222"
                    height="62"
                    rx="12"
                    fill={isHinted ? "#fce0dc" : hasRep ? "#fff3d6" : "#f7f4ee"}
                    stroke={isHinted ? "#a8402f" : hasRep ? "#b7852b" : "#cdbfab"}
                    strokeWidth={hasRep ? "1.8" : "1.4"}
                    strokeDasharray={isHinted || !hasRep ? "5 4" : undefined}
                  />
                  <text x="438" y="125" fontSize="11.2" fontWeight="800" fill={isHinted ? "#7c271b" : hasRep ? "#6b4910" : "#6f665c"}>
                    {isHinted ? "Node B · OFFLINE ✕" : "Node B (Replica 2 · 120°–240°)"}
                  </text>
                  <text x="438" y="143" fontSize="9.2" fontWeight="700" fill={isHinted ? "#7c271b" : "#4f473f"}>
                    {isHinted
                      ? "Temporarily down → Hint held on D!"
                      : hasRep
                        ? "user:42 → v2 \"Maya\" (ACK #2 ✓)"
                        : "Owns other keys (no copy yet)"}
                  </text>

                  {/* Node C / Temporary Node D */}
                  <rect
                    x="424"
                    y="182"
                    width="222"
                    height="62"
                    rx="12"
                    fill={isHinted ? "#fff3d6" : hasRep ? "#f2eaf9" : "#f7f4ee"}
                    stroke={isHinted ? "#b7852b" : hasRep ? "#4f3285" : "#cdbfab"}
                    strokeWidth={hasRep ? "1.8" : "1.4"}
                    strokeDasharray={!hasRep ? "4 4" : undefined}
                  />
                  <text x="438" y="205" fontSize="11.2" fontWeight="800" fill={isHinted ? "#6b4910" : hasRep ? "#4f3285" : "#6f665c"}>
                    {isHinted ? "Node C + Temp Node D (Hint)" : "Node C (Replica 3 · 240°–360°)"}
                  </text>
                  <text x="438" y="223" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    {isMerkle
                      ? "Merkle diff → syncs missing key ✓"
                      : isHinted
                        ? "D stores [for B: user:42] → replays later"
                        : hasQuorum
                          ? "Was v1 → healed by Read Repair ✓"
                          : hasRep
                            ? "3rd durable copy across Zone C"
                            : "Owns other keys (no copy yet)"}
                  </text>
                </>
              )}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Primary / Synced</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Coordinator / Hint</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />N=3 Replica</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Node Down</span>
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
 * 5. STEP 5 — 4 CORE DYNAMO TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Consistency vs Latency",
    state: "W+R>N vs Fast W=1",
    tone: "info" as const,
    title: "1/4 · Consistency vs Latency",
    sub: "Wait for majority or reply fast?",
    points: [
      "W=2, R=2 (N=3) = strong reads, waits for 2nd node",
      "W=1, R=1 = lowest latency (~2 ms), risks stale read",
      "Tune per table: carts pick fast, auth picks W+R>N",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "CAP (Consistency, Availability, Partition Tolerance) theorem in action: waiting for W=2 and R=2 guarantees fresh reads at the cost of the 2nd-fastest node's latency. Dropping to W=1, R=1 gives blazing ~2 ms responses but allows temporary stale reads.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Sloppy vs Strict Quorum",
    state: "Always Writable vs Exact",
    tone: "ok" as const,
    title: "2/4 · Sloppy vs Strict Quorum",
    sub: "Borrow neighbor D or reject?",
    points: [
      "Strict: only original A/B/C count — fails if 2 die",
      "Sloppy: borrow healthy D via Hinted Handoff",
      "Sloppy = 99.99% writes, eventual consistency",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Strict Quorum requires W acknowledgments strictly from the original N=3 home nodes (A, B, C). Sloppy Quorum lets healthy neighbor D accept writes with a hint when B is down — maximizing write availability at the cost of temporary staleness.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · LWW vs Vector Clocks",
    state: "Simple vs Lossless Merge",
    tone: "warn" as const,
    title: "3/4 · LWW vs Vector Clocks",
    sub: "Resolve concurrent split writes",
    points: [
      "LWW (Last Write Wins): highest timestamp wins",
      "Clock skew can silently drop a valid update!",
      "Vector Clocks: detect conflicts → app merges both",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "When two users update the same key during a network split, LWW (Last Write Wins) keeps the newer wall-clock timestamp (simple, used by Cassandra, can lose writes). Vector Clocks track [Node:Counter] pairs so the app merges siblings (e.g., union two shopping carts!).",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Gossip Detection",
    state: "No Single Monitor",
    tone: "db" as const,
    title: "4/4 · Gossip Failure Detection",
    sub: "Peers share heartbeats every 1s",
    points: [
      "Each node pings a few random peers every second",
      "No central master needed to track ring membership",
      "Phi Accrual / timeout marks silent nodes suspect",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "How do 100 peer nodes know Node B crashed without a central master? Every second, each node exchanges a compact heartbeat table with 2–3 random peers (Gossip Protocol). If Node B's counter stops rising across peers, it is marked down in seconds!",
    anchor: { x: 505, y: 256 },
  },
];

export function DynamoTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Nail the 4 hard follow-up trade-offs interviewers probe on Dynamo: Consistency vs Latency, Sloppy vs Strict Quorum, LWW (Last Write Wins) vs Vector Clocks, and Gossip failure detection.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Dynamo Trade-Offs</span>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Consistency vs Latency, Sloppy vs Strict Quorum, LWW vs Vector Clocks, and Gossip Failure Detection">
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
 * 6. STEP 6 — CHOOSE THE RIGHT KV PROFILE (moments: 4)
 * ========================================================================== */

const DYNAMO_CHOOSE_CASES = [
  {
    id: "cart",
    title: "1 · Shopping Cart",
    signal: "Never reject 'Add to Cart' — merge items if network splits",
    winner: "ap" as const,
    winnerTone: "server" as const,
    winnerLabel: "Sloppy + Vector Clocks",
    winnerTools: "N=3 · W=1/2 · Vector Clocks",
    why: "Amazon invented Dynamo for shopping carts! Sloppy Quorum + Hinted Handoff keeps 'Add to Cart' 99.99% writable during outages, and Vector Clocks let the app merge sibling carts by taking the union of items.",
    switchLater: "Switch to a strong CP transaction only at the final Checkout / Payment step where inventory and money must not double-spend.",
    apNote: "Winner! Always writable + lossless cart merge",
    fastNote: "LWW risks silently dropping an added item",
    cpNote: "Rejects cart writes during a rack partition",
  },
  {
    id: "sessions",
    title: "2 · User Sessions",
    signal: "Millions of login tokens & UI themes — sub-5 ms lookups + TTL",
    winner: "fast" as const,
    winnerTone: "client" as const,
    winnerLabel: "Fast Quorum + LWW",
    winnerTools: "W=1, R=1 · LWW · Auto TTL",
    why: "User sessions and theme preferences value ultra-low latency (~2 ms) and automatic TTL (Time To Live) expiry over multi-version conflict merging. Fast W=1/R=1 with LWW (Last Write Wins) keeps costs low and reads instant.",
    switchLater: "Raise to W=2, R=2 for security-critical token revocation or password-reset sessions so logged-out tokens cannot be reused.",
    apNote: "Vector clocks add unneeded sibling merge logic",
    fastNote: "Winner! ~2 ms lookups + simple LWW + TTL",
    cpNote: "Cross-AZ consensus slows every single page load",
  },
  {
    id: "bank",
    title: "3 · Bank Balance",
    signal: "Zero double-spend, zero stale reads — exact linearizable ledger",
    winner: "cp" as const,
    winnerTone: "db" as const,
    winnerLabel: "Strong CP (Raft / SQL)",
    winnerTools: "Strict W+R>N or Raft/Paxos",
    why: "Do NOT use an eventually consistent AP Dynamo store for bank balances! Concurrent withdrawals during a split would overdraw the account. Pick a Strong CP system (Raft/Paxos consensus or ACID SQL ledger) that rejects ambiguous writes.",
    switchLater: "Keep Dynamo for fast read-only account activity feeds or user metadata, while keeping the core money ledger strictly CP.",
    apNote: "Dangerous: sloppy quorum allows double-spend!",
    fastNote: "Broken: stale reads can approve overdrafts",
    cpNote: "Winner! Linearizable ledger — zero double-spend",
  },
  {
    id: "analytics",
    title: "4 · Analytics Counters",
    signal: "High-volume page views & likes — massive write throughput",
    winner: "fast" as const,
    winnerTone: "warn" as const,
    winnerLabel: "W=1 Async + CRDT",
    winnerTools: "W=1, R=1 · LSM · Counter CRDT",
    why: "Page-view and like counters take massive write spikes where being off by 1 for a second is fine. Use W=1 writes on an LSM (Log-Structured Merge) Tree engine (plus additive CRDT counters so concurrent increments merge cleanly).",
    switchLater: "Switch to a streaming aggregator (Kafka + Flink) if you need complex multi-dimensional SQL rollups and window joins.",
    apNote: "Full vector clocks are heavy for simple +1 counts",
    fastNote: "Winner! Massive write speed + additive merge",
    cpNote: "Consensus locks bottleneck high-volume clicks",
  },
] as const;

export function DynamoChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DYNAMO_CHOOSE_CASES.length - 1);
  const c = DYNAMO_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "ap",
      label: "AP Dynamo (Sloppy Quorum + Vector Clocks)",
      icon: "/icons/dynamo/quorum-nodes.jpg",
      y: 18,
      note: c.apNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "ap",
    },
    {
      key: "fast",
      label: "Fast KV (W=1, R=1 + LWW / CRDT + TTL)",
      icon: "/icons/dynamo/hash-ring.jpg",
      y: 74,
      note: c.fastNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "fast",
    },
    {
      key: "cp",
      label: "Strong CP Store (Strict Consensus / Raft)",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.cpNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "cp",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world workloads to the right consistency &amp; quorum profile — and spot the one workload (<b>Bank Balance</b>) where you should NOT use an AP Dynamo store!
        </span>
      </div>

      <div className={s.grid4}>
        {DYNAMO_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning KV store profile comparison for ${c.title}`}>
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
 * 7. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Dynamo KV Hub: Start with sizing (100K ops/sec, 10 TB logical → 30 TB raw at N=3), then walk the 3 branches — Consistent Hashing + Vnodes for partitioning, Quorum (W+R>N) + Vector Clocks for replication, and Gossip + Hinted Handoff + Merkle Trees for self-healing.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Node Crashes",
    say: "Point at Branch 3 (Self-Healing): Gossip heartbeats detect the dead node in seconds without a master. Sloppy Quorum + Hinted Handoff writes to healthy neighbor D so writes stay 100% online; once B recovers, D replays the hints and Merkle Trees sync any remaining drift.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q2 · Stale Read",
    say: "Point at Branch 2 (Quorum & Clocks): Set W + R > N (e.g., N=3, W=2, R=2) so every read overlaps with the latest write on at least 1 replica. When the Coordinator spots a stale v1 replica alongside v2, it returns v2 immediately and fires async Read Repair to heal the stale node.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Split Conflict",
    say: "Point above Branch 2 wire: During a network partition, two writes to the same key can diverge. For simple apps, use LWW (Last Write Wins) with timestamps; for lossless shopping carts, attach Vector Clocks ([A:1, B:1]) so the Coordinator returns both siblings and the client merges them cleanly.",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q4 · Add Node",
    say: "Point at Branch 1 (Partitioning): On a Consistent Hashing ring with ~150 Virtual Nodes per host, adding a new server claims small slices evenly across the ring — moving only ~1/N of keys with zero global reshuffle and zero downtime!",
    anchor: { x: 506, y: 20 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What happens when a storage node crashes mid-write?",
    a: "Gossip detects the outage, Sloppy Quorum + Hinted Handoff stores the write on neighbor D, and Merkle Trees catch up any long-offline drift.",
  },
  {
    tab: 2,
    q: "Q2 · How do you prevent stale reads without a single leader?",
    a: "Enforce W + R > N (e.g., N=3, W=2, R=2) so read and write sets overlap, then heal lagging replicas automatically with async Read Repair.",
  },
  {
    tab: 3,
    q: "Q3 · How do you resolve conflicting writes during a network split?",
    a: "Use LWW (Last Write Wins) for simple session data, or Vector Clocks to detect concurrent siblings and merge them at the application layer.",
  },
  {
    tab: 4,
    q: "Q4 · What happens when you add a new server to scale capacity?",
    a: "The new server claims ~150 Virtual Nodes around the Consistent Hashing ring, streaming only ~1/N of keys evenly from existing peers.",
  },
] as const;

const PITCH_30S =
  "A Dynamo-style distributed KV (Key-Value) Store achieves 100K+ ops/sec and 99.99% availability with zero single leader. We partition keys across a Consistent Hashing ring using ~150 Virtual Nodes per host so adding a node moves only ~1/N of data without hotspots. Every key is replicated to N=3 clockwise nodes across distinct racks, and clients tune consistency via the W + R > N quorum rule (W=2, R=2 for strong reads; W=1 for lowest latency). Each node uses an LSM (Log-Structured Merge) Tree with a WAL (Write-Ahead Log), MemTable, SSTables, and Bloom Filters for fast sequential writes. Finally, Gossip heartbeats detect failures, Hinted Handoff keeps writes online during outages, Vector Clocks or LWW resolve split conflicts, and Read Repair + Merkle Trees self-heal replicas automatically.";

const MEMORY_PILLS = [
  "Consistent Hashing + 150 Vnodes (~1/N Move)",
  "N=3 Replicas Across 3 Distinct Racks",
  "W + R > N = Guaranteed Quorum Overlap",
  "LSM Tree: WAL → MemTable → SSTable + Bloom",
  "Hinted Handoff + Read Repair + Merkle Trees",
  "LWW (Simple) vs Vector Clocks (Lossless Merge)",
];

export function DynamoInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showPart = idx === 0 || idx === 4;
  const showQuorum = idx === 0 || idx === 2 || idx === 3;
  const showHeal = idx === 0 || idx === 1;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Dynamo whiteboard: connect the leaderless KV (Key-Value) Hub to <b>Partitioning (Hash Ring &amp; Vnodes)</b>, <b>Quorum &amp; Clocks (W+R&gt;N)</b>, and <b>Self-Healing (Gossip, Hinted Handoff, Merkle)</b>.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Dynamo KV Store hub to Consistent Hashing, Quorum and Vector Clocks, and Self-Healing">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Dynamo KV Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/dynamo/hash-ring.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Dynamo KV Store</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">100K/s · N=3 · LSM</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showPart ? "#b7852b" : "#d6cfc4"} strokeWidth={showPart ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showQuorum ? "#244019" : "#d6cfc4"} strokeWidth={showQuorum ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showHeal ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showHeal ? "2.4" : "1.5"}
            strokeDasharray={idx === 1 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showPart && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showQuorum && idx !== 3 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showHeal && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Split Conflict badge on Branch 2 wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 3 && (
            <g>
              <rect x="192" y="120" width="148" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                LWW vs Vector Clocks
              </text>
            </g>
          )}

          {/* Branch 1: Partitioning */}
          <g opacity={showPart ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 4 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/dynamo/hash-ring.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Partitioning (Hash Ring)</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">150 Vnodes/host · ~1/N move · LSM</text>
          </g>

          {/* Branch 2: Replication & Quorum */}
          <g opacity={showQuorum ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/dynamo/quorum-nodes.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Quorum &amp; Clocks</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">N=3 · W+R&gt;N · Read Repair · Clocks</text>
          </g>

          {/* Branch 3: Self-Healing */}
          <g opacity={showHeal ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 1 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Self-Healing Ring</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">Gossip · Hinted Handoff · Merkle</text>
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
          <small>Step 1 · Split &amp; Size</small>
          <span>100K ops/s, 30 TB raw (N=3), Consistent Hashing + 150 Vnodes, LSM Tree on disk.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Quorum &amp; Clocks</small>
          <span>Tune W + R &gt; N for strong reads; pick LWW for speed or Vector Clocks for lossless merge.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Self-Heal Failures</small>
          <span>Gossip detects dead peers; Hinted Handoff, Read Repair, and Merkle Trees repair automatically.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I partition keys on a Consistent Hashing ring with 150 Virtual Nodes per host, replicate to N=3 distinct racks using tunable W + R &gt; N quorums on LSM-Tree storage, and stay available through crashes with Gossip, Hinted Handoff, Read Repair, and Merkle Trees.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just shard keys with hash(key) % N, use one master database to avoid conflicts, and store bank balances in an eventually consistent W=1 sloppy quorum.&rdquo;
        </div>
      </div>
    </div>
  );
}
