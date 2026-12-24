"use client";

/*
 * Bespoke white-stage visual scenes for Job Scheduler & Workflows:
 *   0. SchedulerIntroScene      (sch-intro, moments: 4) — End-user intro: The Pain, Schedule a Job, Step Runs on Time, Auto-Retry & Done
 *   1. SchedulerPillarsScene    (sch-pillars, moments: 2) — Timed Trigger (Durable Queue) vs Step Workflow (DAG & Retry) + At a glance + mini SVG
 *   2. SchedulerSizingScene     (sch-sizing, moments: 6) — Scope, 100M Jobs/day, Trigger Precision, Worker Pools, Lease Locks, Dead-Letter Math
 *   3. SchedulerArchScene       (sch-architecture, moments: 6) — Single Cron, Time-Bucket Queue, Leader Scheduler, Lease Worker Fleet, DAG State Machine, Retries & DLQ
 *   4. SchedulerTradeoffsScene  (sch-tradeoffs, moments: 4) — 2×2 Next-synced spotlight grid: Pull vs Push Workers, Cron vs DAG, At-Least-Once Idempotency, Split-Brain Leases
 *   5. SchedulerChooseScene     (sch-choose, moments: 4) — Payment Workflows, ML Data Pipeline, Simple Nightly Task, Delayed Emails
 *   6. SchedulerInterviewScene  (sch-interview, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./SchedulerScene.module.css";

/* ============================================================================
 * 0. INTRO — WHAT IS A JOB SCHEDULER & WORKFLOW? (4-Step Next-Synced Story)
 * ========================================================================== */

const INTRO_STEPS = [
  "1 · The Pain",
  "2 · Schedule a Job",
  "3 · Step Runs on Time",
  "4 · Auto-Retry & Done",
] as const;

const INTRO_TASKS = [
  {
    id: "invoices",
    label: "Send Invoices",
    schedule: "Daily · 9:00 AM",
    timeShort: "9:00 AM",
    hourDeg: -90,
    steps: ["1 · Charge Card", "2 · Create Receipt", "3 · Send Email"],
    stepShort: ["Charge", "Receipt", "Email"],
    failReason: "Email server blinked",
    times: ["09:00:01", "09:00:02", "09:00:07"],
    cleanEnd: "09:00:04",
  },
  {
    id: "photos",
    label: "Resize Photos",
    schedule: "Hourly · :00",
    timeShort: "10:00 AM",
    hourDeg: -60,
    steps: ["1 · Fetch Photos", "2 · Resize Sizes", "3 · Save Album"],
    stepShort: ["Fetch", "Resize", "Save"],
    failReason: "Photo server blinked",
    times: ["10:00:01", "10:00:02", "10:00:07"],
    cleanEnd: "10:00:04",
  },
  {
    id: "backup",
    label: "Nightly Backup",
    schedule: "Nightly · 2:00 AM",
    timeShort: "2:00 AM",
    hourDeg: 60,
    steps: ["1 · Copy Data", "2 · Zip Files", "3 · Store Safely"],
    stepShort: ["Copy", "Zip", "Store"],
    failReason: "Upload link blinked",
    times: ["02:00:01", "02:00:02", "02:00:07"],
    cleanEnd: "02:00:04",
  },
] as const;

const CONVEYOR_STAGES = ["Queued", "Running", "Retry ↺", "Done ✓"] as const;

export function SchedulerIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [taskIdx, setTaskIdx] = useState(0);
  const [simulateHiccup, setSimulateHiccup] = useState(true);

  const task = INTRO_TASKS[taskIdx];
  const focusRunner = step >= 2;

  const handlePrimaryAction = () => {
    if (step === 0) onPick?.(1);
    else if (step === 1) onPick?.(2);
    else if (step === 2) onPick?.(3);
    else onPick?.(0);
  };

  const stageTone = (idx: number): "idle" | "active" | "passed" | "fail" | "retry" => {
    if (step === 0) return idx === 0 ? "fail" : "idle";
    if (step === 1) return idx === 0 ? "active" : "idle";
    if (step === 2) {
      if (idx === 0) return "passed";
      if (idx === 1) return "active";
      return "idle";
    }
    // step === 3
    if (idx === 0 || idx === 1) return "passed";
    if (idx === 2) return simulateHiccup ? "retry" : "idle";
    return "passed";
  };

  const rowState = (pipeIdx: number): "crash" | "idle" | "queued" | "running" | "retry" | "done" => {
    if (step === 0) return pipeIdx === 0 ? "crash" : "idle";
    if (step === 1) return "queued";
    if (step === 2) {
      if (pipeIdx === 0) return "done";
      if (pipeIdx === 1) return "running";
      return "queued";
    }
    if (pipeIdx === 2 && simulateHiccup) return "retry";
    return "done";
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Everyday view</span>
        <span>
          See how a <b>Job Scheduler &amp; Workflow</b> replaces fragile single-laptop scripts with a shared clock and a self-healing step runner — click any job, toggle a hiccup, or press <b>Next</b>!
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

        <div className={s.schedulerDemoGrid}>
          {/* LEFT: Task & Schedule Trigger Card */}
          <div
            className={s.triggerCard}
            data-focus={!focusRunner}
            data-point-now={!focusRunner ? "" : undefined}
            data-point-under={!focusRunner ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step === 1 ? 1 : 1)}
          >
            <div className={s.cardTopStrip}>
              <span className={s.cardTopTitle}>
                <span className={s.statusDot} data-tone={step === 0 ? "bad" : step === 1 ? "info" : step === 2 ? "warn" : "ok"} />
                Schedule Trigger
              </span>
              <span className={s.rolePill} data-tone={step === 0 ? "bad" : step === 1 ? "info" : step === 2 ? "warn" : "ok"}>
                {step === 0 && "Laptop asleep"}
                {step === 1 && `Saved · ${task.timeShort}`}
                {step === 2 && "Firing now!"}
                {step === 3 && "On schedule ✓"}
              </span>
            </div>

            {/* Bespoke Animated Timer Clock + Task Blueprint SVG */}
            <svg
              className={s.clockCanvas}
              viewBox="0 0 264 116"
              role="img"
              aria-label={`Schedule clock showing ${task.label} at ${task.schedule}`}
            >
              <rect x="0" y="0" width="264" height="116" fill={step === 0 ? "#fdf4f2" : "#f8f5ee"} />
              {/* Subtle notebook grid lines */}
              <path d="M 0 38 L 264 38 M 0 78 L 264 78" stroke="rgba(42,38,34,0.06)" strokeWidth="1" />

              {/* LEFT HALF: Analog Timer Clock */}
              <g transform="translate(58, 58)">
                {/* Firing pulse rings in Step 2 */}
                {step === 2 && (
                  <>
                    <circle r="36" fill="none" stroke="#b7852b" strokeWidth="2.2">
                      <animate attributeName="r" values="34;48;34" dur="1.5s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.75;0.05;0.75" dur="1.5s" repeatCount="indefinite" />
                    </circle>
                    {/* Ringing bell arcs */}
                    <path d="M -29 -28 Q -37 -35 -26 -42" fill="none" stroke="#b7852b" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M 29 -28 Q 37 -35 26 -42" fill="none" stroke="#b7852b" strokeWidth="2.2" strokeLinecap="round" />
                  </>
                )}

                {/* Clock outer casing */}
                <circle
                  r="34"
                  fill={step === 0 ? "#fce0dc" : step === 1 ? "#dfebf9" : step === 2 ? "#fff3d6" : "#e2f2d7"}
                  stroke={step === 0 ? "#a8402f" : step === 1 ? "#1e3568" : step === 2 ? "#b7852b" : "#244019"}
                  strokeWidth="2.2"
                />
                <circle r="28" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />

                {/* 12 / 3 / 6 / 9 ticks */}
                <line x1="0" y1="-25" x2="0" y2="-21" stroke="#2a2622" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="25" y1="0" x2="21" y2="0" stroke="#2a2622" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="0" y1="25" x2="0" y2="21" stroke="#2a2622" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="-25" y1="0" x2="-21" y2="0" stroke="#2a2622" strokeWidth="1.6" strokeLinecap="round" />

                {step === 0 ? (
                  <>
                    {/* Stuck / dead timer X and ZZZ */}
                    <path d="M -10 -10 L 10 10 M 10 -10 L -10 10" stroke="#a8402f" strokeWidth="2.8" strokeLinecap="round" />
                    <text x="26" y="-24" fontSize="9.5" fontWeight="900" fill="#a8402f">
                      Zzz
                      <animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" repeatCount="indefinite" />
                    </text>
                  </>
                ) : (
                  <>
                    {/* Hour hand aligned to selected job's schedule */}
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="-14"
                      stroke="#2a2622"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      transform={`rotate(${task.hourDeg})`}
                    />
                    {/* Minute hand at :00 */}
                    <line x1="0" y1="0" x2="0" y2="-20" stroke="#1e3568" strokeWidth="2" strokeLinecap="round" />
                    {/* Live sweeping second hand when firing/running */}
                    {step >= 2 && (
                      <line x1="0" y1="2" x2="0" y2="-22" stroke="#b7852b" strokeWidth="1.2" strokeLinecap="round">
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0 0 0"
                          to="360 0 0"
                          dur={step === 2 ? "4s" : "12s"}
                          repeatCount="indefinite"
                        />
                      </line>
                    )}
                    <circle r="3" fill="#2a2622" />
                  </>
                )}

                {/* Bottom digital pill under clock */}
                <rect
                  x="-31"
                  y="38"
                  width="62"
                  height="15"
                  rx="7.5"
                  fill={step === 0 ? "#fce0dc" : step === 3 ? "#e2f2d7" : "#fff"}
                  stroke="#2a2622"
                  strokeWidth="1.2"
                />
                <text
                  x="0"
                  y="48.5"
                  textAnchor="middle"
                  fontSize="8.2"
                  fontWeight="800"
                  fill={step === 0 ? "#7c271b" : step === 3 ? "#244019" : "#2a2622"}
                >
                  {step === 0 ? "MISSED!" : task.timeShort}
                </text>
              </g>

              {/* RIGHT HALF: Active Job Summary Card inside SVG */}
              <g transform="translate(108, 14)">
                <rect
                  x="0"
                  y="0"
                  width="144"
                  height="88"
                  rx="11"
                  fill="#fff"
                  stroke={step === 0 ? "#a8402f" : "#2a2622"}
                  strokeWidth="1.4"
                />
                <text x="10" y="18" fontSize="8" fontWeight="800" fill="#6f665c">
                  {step === 0 ? "ONE LAPTOP SCRIPT" : "SHARED PLANNER"}
                </text>
                <text x="10" y="34" fontSize="11.2" fontWeight="900" fill="#2a2622">
                  {task.label}
                </text>
                <text x="10" y="47" fontSize="8.6" fontWeight="700" fill={step === 0 ? "#a8402f" : "#1e3568"}>
                  {step === 0 ? "⚠ Rebooted at midnight" : `🕒 ${task.schedule}`}
                </text>

                {/* Mini 3-step preview pills */}
                {task.stepShort.map((shortLabel, idx) => {
                  const st = rowState(idx);
                  const fill =
                    st === "crash"
                      ? "#fce0dc"
                      : st === "done"
                        ? "#e2f2d7"
                        : st === "running"
                          ? "#dfebf9"
                          : st === "retry"
                            ? "#fff3d6"
                            : "#f4efe6";
                  const stroke =
                    st === "crash"
                      ? "#a8402f"
                      : st === "done"
                        ? "#244019"
                        : st === "running"
                          ? "#1e3568"
                          : st === "retry"
                            ? "#b7852b"
                            : "#cfc4b4";
                  return (
                    <g key={shortLabel} transform={`translate(${10 + idx * 43}, 58)`}>
                      <rect x="0" y="0" width="38" height="20" rx="6" fill={fill} stroke={stroke} strokeWidth="1.2" />
                      <text x="19" y="12.8" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#2a2622">
                        {shortLabel}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Interactive Trigger Controls */}
            <div className={s.cardBody}>
              <div className={s.jobSelectorWrap}>
                <span className={s.microLabel}>Pick a recurring job</span>
                <div className={s.jobChips} role="group" aria-label="Choose example job">
                  {INTRO_TASKS.map((it, i) => (
                    <button
                      key={it.id}
                      type="button"
                      className={s.jobChip}
                      aria-pressed={taskIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        setTaskIdx(i);
                      }}
                    >
                      {it.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={s.hiccupRow}>
                <div className={s.hiccupText}>
                  <b>Test a brief hiccup</b>
                  <span>{simulateHiccup ? `${task.failReason} on Step 3` : "All 3 steps pass on try #1"}</span>
                </div>
                <button
                  type="button"
                  className={s.hiccupToggle}
                  aria-pressed={simulateHiccup}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSimulateHiccup((v) => !v);
                  }}
                >
                  {simulateHiccup ? "Hiccup ON" : "Hiccup OFF"}
                </button>
              </div>

              <button
                type="button"
                className={s.primaryActionBtn}
                data-tone={step === 0 ? "ink" : step === 1 ? "warn" : step === 2 ? "info" : "ok"}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrimaryAction();
                }}
              >
                {step === 0 && "Move to Shared Scheduler →"}
                {step === 1 && `Fire ${task.timeShort} Trigger →`}
                {step === 2 && (simulateHiccup ? "Handle Step 3 Hiccup →" : "Complete All 3 Steps →")}
                {step === 3 && "Replay From The Pain ↺"}
              </button>
            </div>
          </div>

          {/* MIDDLE: Live Dispatch Bridge */}
          <div className={s.dispatchBridge} aria-hidden="true">
            <span
              className={s.bridgePill}
              data-tone={step === 0 ? "bad" : step === 1 ? "info" : step === 2 ? "warn" : "ok"}
            >
              {step === 0 && "Broken"}
              {step === 1 && "Saved"}
              {step === 2 && "Fire →"}
              {step === 3 && "← Done"}
            </span>
            <svg width="52" height="28" viewBox="0 0 52 28">
              <path
                d="M 4 14 L 48 14"
                stroke={step === 0 ? "#c96f62" : step === 1 ? "#1e3568" : step === 2 ? "#b7852b" : "#244019"}
                strokeWidth="2.4"
                strokeDasharray="4 3"
                fill="none"
              />
              {step === 0 ? (
                <g transform="translate(26, 14)">
                  <circle r="7" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" stroke="#a8402f" strokeWidth="1.8" strokeLinecap="round" />
                </g>
              ) : (
                <circle
                  r="4"
                  fill={step === 1 ? "#1e3568" : step === 2 ? "#b7852b" : "#244019"}
                  stroke="#2a2622"
                  strokeWidth="1.1"
                >
                  <animateMotion
                    dur={step === 2 ? "1.1s" : "1.6s"}
                    repeatCount="indefinite"
                    path={step === 3 ? "M 48 14 L 4 14" : "M 4 14 L 48 14"}
                  />
                </circle>
              )}
            </svg>
            <span className={s.bridgePill}>
              {step === 0 && "0 runs"}
              {step === 1 && "Locked"}
              {step === 2 && "On time"}
              {step === 3 && (simulateHiccup ? "7 sec" : "4 sec")}
            </span>
          </div>

          {/* RIGHT: Visual Multi-Step Job Runner Conveyor */}
          <div
            className={s.runnerCard}
            data-focus={focusRunner}
            data-point-now={focusRunner ? "" : undefined}
            data-point-under={focusRunner ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.cardTopStrip}>
              <span className={s.cardTopTitle}>
                <span className={s.statusDot} data-tone={step === 0 ? "bad" : step === 1 ? "info" : step === 2 ? "warn" : "ok"} />
                Job Runner Conveyor
              </span>
              <span className={s.rolePill} data-tone={step === 0 ? "bad" : step === 1 ? "info" : step === 2 ? "warn" : "ok"}>
                {step === 0 && "Stuck script"}
                {step === 1 && "Queued & ready"}
                {step === 2 && "Running ▶"}
                {step === 3 && "All 3 done ✓"}
              </span>
            </div>

            {/* 4-Stage Conveyor Lifecycle Strip: Queued → Running → Retry ↺ → Done ✓ */}
            <div className={s.conveyorTrack}>
              {CONVEYOR_STAGES.map((stageLabel, idx) => (
                <div key={stageLabel} className={s.conveyorStageWrap}>
                  <span className={s.conveyorStage} data-stage={stageTone(idx)}>
                    {stageLabel}
                  </span>
                  {idx < CONVEYOR_STAGES.length - 1 && <span className={s.conveyorArrow}>→</span>}
                </div>
              ))}
            </div>

            {/* Visual Conveyor Belt SVG showing task crates moving safely */}
            <svg
              className={s.conveyorSvg}
              viewBox="0 0 284 72"
              role="img"
              aria-label="Visual multi-step job runner conveyor showing steps moving from Queued to Running, Retry, and Done"
            >
              <rect x="0" y="0" width="284" height="72" fill={step === 0 ? "#fdf4f2" : "#faf7f2"} />

              {/* Conveyor Belt Rails */}
              <rect x="14" y="48" width="256" height="12" rx="6" fill="#ebe3d6" stroke="#2a2622" strokeWidth="1.4" />
              {/* Belt rollers */}
              {[26, 68, 110, 152, 194, 236, 258].map((cx) => (
                <circle key={cx} cx={cx} cy="54" r="3.2" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
              ))}
              {/* Animated conveyor motion dashes when running */}
              {step === 2 && (
                <line
                  x1="22"
                  y1="48"
                  x2="262"
                  y2="48"
                  stroke="#b7852b"
                  strokeWidth="2.4"
                  strokeDasharray="8 8"
                >
                  <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.7s" repeatCount="indefinite" />
                </line>
              )}

              {/* Retry loop arc above Step 3 crate when Step 3 + hiccup ON */}
              {step === 3 && simulateHiccup && (
                <g>
                  <path
                    d="M 218 20 C 218 4, 254 4, 254 20"
                    fill="none"
                    stroke="#b7852b"
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                  <polygon points="254,22 250,15 258,15" fill="#b7852b" />
                  <text x="236" y="10" textAnchor="middle" fontSize="7.4" fontWeight="900" fill="#6b4910">
                    ↺ 5s retry
                  </text>
                </g>
              )}

              {/* 3 Job Step Crates on the Conveyor */}
              {task.stepShort.map((shortLabel, idx) => {
                const st = rowState(idx);
                const x = 22 + idx * 84;
                const fill =
                  st === "crash"
                    ? "#fce0dc"
                    : st === "done"
                      ? "#e2f2d7"
                      : st === "running"
                        ? "#fff3d6"
                        : st === "retry"
                          ? "#e2f2d7"
                          : st === "queued"
                            ? "#dfebf9"
                            : "#f1ece4";
                const stroke =
                  st === "crash"
                    ? "#a8402f"
                    : st === "done" || st === "retry"
                      ? "#244019"
                      : st === "running"
                        ? "#b7852b"
                        : st === "queued"
                          ? "#1e3568"
                          : "#b8afa3";
                const tag =
                  st === "crash"
                    ? "CRASH!"
                    : st === "done"
                      ? "DONE ✓"
                      : st === "running"
                        ? "RUN ▶"
                        : st === "retry"
                          ? "RETRY ✓"
                          : st === "queued"
                            ? "QUEUED"
                            : "SKIPPED";
                return (
                  <g key={shortLabel} transform={`translate(${x}, 18)`}>
                    <rect x="0" y="0" width="72" height="28" rx="7" fill={fill} stroke={stroke} strokeWidth="1.6" />
                    <text x="36" y="11.5" textAnchor="middle" fontSize="7.2" fontWeight="900" fill={stroke}>
                      {tag}
                    </text>
                    <text x="36" y="22.5" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#2a2622">
                      {idx + 1}. {shortLabel}
                    </text>
                    {st === "running" && (
                      <circle cx="64" cy="7" r="3" fill="#b7852b">
                        <animate attributeName="opacity" values="1;0.2;1" dur="0.8s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Multi-Step Timeline Details */}
            <div className={s.stepTimeline}>
              {task.steps.map((stepName, idx) => {
                const st = rowState(idx);
                const statusLabel =
                  st === "crash"
                    ? "Crashed!"
                    : st === "idle"
                      ? "Never ran"
                      : st === "queued"
                        ? step === 1
                          ? "Queued"
                          : "Next up"
                        : st === "running"
                          ? "Running…"
                          : st === "retry"
                            ? "Retried ✓"
                            : "Done ✓";
                const timeStamp =
                  step === 0
                    ? idx === 0
                      ? "00:00"
                      : "—"
                    : step === 1
                      ? task.timeShort
                      : step === 2
                        ? idx === 0
                          ? task.times[0]
                          : idx === 1
                            ? "now"
                            : "waiting"
                        : idx === 2
                          ? simulateHiccup
                            ? task.times[2]
                            : task.cleanEnd
                          : task.times[idx];
                const note =
                  step === 0
                    ? idx === 0
                      ? "Laptop rebooted mid-run — stopped silently!"
                      : "Blocked forever until someone notices."
                    : step === 1
                      ? "Saved in shared planner — survives reboots."
                      : step === 2
                        ? idx === 0
                          ? "Finished cleanly → unlocked Step 2."
                          : idx === 1
                            ? "Healthy worker running this step now."
                            : "Waits safely until Step 2 finishes."
                        : idx === 2 && simulateHiccup
                          ? `${task.failReason} → waited 5s → retry #2 succeeded!`
                          : idx === 0
                            ? "Done on try #1 — never re-run during retry!"
                            : "Completed cleanly on schedule.";

                return (
                  <div key={stepName} className={s.timelineRow} data-state={st}>
                    <div className={s.timelineHead}>
                      <span className={s.timelineTitle}>{stepName}</span>
                      <span className={s.timelineMetaRight}>
                        <span className={s.timelineTime}>{timeStamp}</span>
                        <span className={s.timelineBadge} data-state={st}>{statusLabel}</span>
                      </span>
                    </div>
                    <span className={s.timelineNote}>{note}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Never misses runs</span>
              <span className={s.introBenefitPill}>Runs steps in order</span>
              <span className={s.introBenefitPill}>Auto-retries hiccups</span>
              <span className={s.introBenefitPill}>No double work</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Airflow</span>
              <span className={s.introAppPill}>Temporal</span>
              <span className={s.introAppPill}>GitHub Actions</span>
              <span className={s.introAppPill}>Stripe Billing</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full end-user story! Ready to see how engineers build it at scale?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. PILLARS — TIMED TRIGGER vs STEP WORKFLOW (moments: 2)
 * ========================================================================== */

const SCHEDULER_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Timed Trigger (Durable Queue)",
    icon: "/icons/scheduler/job-clock.jpg",
    badge: "Time Buckets",
    meta: "Store millions of future fire times in sharded time buckets so jobs launch within ~1 second even if schedulers crash",
    heading: "Timed Trigger (Durable Queue) — At a glance",
    tag: "100M Jobs/day · Sharded Clock",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like an airport departure board with 60-second slots: instead of scanning every flight all day, gates only read the current minute's slot.",
      },
      {
        label: "What happens",
        text: "API (Application Programming Interface) saves jobs into a durable DB (Database) partitioned by fire-time bucket (e.g., 2026-05-01 09:00); a Leader Scheduler polls due buckets and enqueues ready jobs.",
      },
      {
        label: "Scale & precision",
        text: "~1,160 jobs/sec average (~10,000+ jobs/sec at top-of-the-hour spikes like 9:00 AM!) with ~1–2 second trigger accuracy.",
      },
      {
        label: "Core guarantee",
        text: "At-least-once firing: if a scheduler crashes mid-minute, a standby leader reads the same unfinished time bucket and never drops a job.",
      },
    ],
    pro: "Partitioning by time bucket keeps database queries tiny and fast — you never scan billions of future jobs.",
    con: "Top-of-the-hour bursts (9:00:00 AM) create hot buckets unless you sub-shard by hash(job_id) and add jitter.",
  },
  {
    id: "server" as const,
    title: "2 · Step Workflow (DAG & Retry)",
    icon: "/icons/scheduler/dag-flow.jpg",
    badge: "DAG Engine",
    meta: "Orchestrate multi-step chains as a DAG (Directed Acyclic Graph) with durable state checkpoints, leases, and exponential retries",
    heading: "Step Workflow (DAG & Retry) — At a glance",
    tag: "State Machine · Auto-Retry",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a restaurant kitchen ticket rail: you cannot plate the steak until both the grill and sauce steps check off — and if a pan drops, you only redo that one dish.",
      },
      {
        label: "What happens",
        text: "Each step is a node in a DAG (Directed Acyclic Graph). When Step A finishes and writes its checkpoint to the DB, the orchestrator unlocks dependent Step B and Step C for workers to pull.",
      },
      {
        label: "Worker safety",
        text: "Workers pull tasks with a short lease lock (e.g., 30s) and send heartbeats; if a worker dies, the lease expires and another worker retries safely using an idempotency key.",
      },
      {
        label: "Failure isolation",
        text: "Transient errors retry with exponential backoff + jitter; poison jobs that fail max attempts move to a DLQ (Dead-Letter Queue) for inspection and replay.",
      },
    ],
    pro: "Checkpointing after every step means a 10-step workflow resumes at Step 6 after a crash instead of restarting from Step 1.",
    con: "Because retries guarantee at-least-once execution, every step handler must be idempotent so double runs never double-charge.",
  },
] as const;

export function SchedulerPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SCHEDULER_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = SCHEDULER_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a distributed Job Scheduler &amp; Workflow system into its two clean engines: a <b>Timed Trigger</b> that fires due jobs from sharded time buckets, and a <b>Step Workflow</b> engine that runs DAG (Directed Acyclic Graph) chains with leases and retries.
        </span>
      </div>

      <div className={s.grid2}>
        {SCHEDULER_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Timed Trigger flow: Schedule API writes to Time-Bucket DB, Leader Scheduler polls current minute bucket, and pushes due jobs to Ready Queue">
              {/* Wires painted BEFORE nodes */}
              <path d="M 148 59 L 204 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 552 59 L 588 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 148 59 L 204 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 358 59 L 414 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.3s" path="M 552 59 L 588 59" />
              </circle>

              {/* Schedule API */}
              <rect x="14" y="22" width="134" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="81" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Schedule API</text>
              <text x="81" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">POST /jobs (9 AM)</text>
              <text x="81" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">100M jobs/day</text>

              {/* Time-Bucket DB */}
              <rect x="204" y="18" width="154" height="82" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="281" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Time-Bucket DB</text>
              <text x="281" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Bucket [09:00 · S1..8]</text>
              <text x="281" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">No full-table scan ✓</text>

              {/* Leader Poller */}
              <rect x="414" y="22" width="138" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="483" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Leader Poller</text>
              <text x="483" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Claims due bucket</text>
              <text x="483" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">~1s precision ✓</text>

              {/* Ready Queue */}
              <rect x="588" y="24" width="78" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="627" y="53" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Ready</text>
              <text x="627" y="70" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Queue →</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Step Workflow DAG flow: Step A forks into Step B and Step C, then joins at Step D with automatic retry and DLQ guard">
              {/* Wires painted BEFORE nodes */}
              <path d="M 136 59 L 194 34" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 136 59 L 194 84" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 332 34 L 392 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 332 84 L 392 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 526 59 L 570 59" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />

              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 136 59 L 194 34" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 136 59 L 194 84" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 332 34 L 392 59" />
              </circle>

              {/* Step A */}
              <rect x="14" y="26" width="122" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="75" y="51" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Step A · Done ✓</text>
              <text x="75" y="68" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Checkpoint saved</text>

              {/* Step B */}
              <rect x="194" y="12" width="138" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="263" y="31" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">Step B · Worker 1</text>
              <text x="263" y="46" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">30s Lease + Heartbeat</text>

              {/* Step C */}
              <rect x="194" y="62" width="138" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="263" y="81" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">Step C · Retry #2</text>
              <text x="263" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Exp Backoff + Jitter</text>

              {/* Step D */}
              <rect x="392" y="26" width="134" height="66" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="459" y="51" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Step D · Join</text>
              <text x="459" y="68" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Waits for B &amp; C ✓</text>

              {/* DLQ */}
              <rect x="570" y="28" width="96" height="62" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="618" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">DLQ Guard</text>
              <text x="618" y="69" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">After max tries</text>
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
 * 2. SIZING — BACK-OF-THE-ENVELOPE MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Clarify scope first: one-off delayed jobs, recurring cron schedules, and multi-step DAG (Directed Acyclic Graph) workflows. Target ~1–2 second trigger accuracy, at-least-once delivery with idempotency, high availability, and isolated tenant queues.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 100M Jobs/day",
    state: "1.16K avg · 15K peak",
    tone: "ok" as const,
    note: "100 million jobs/day ÷ 86,400 sec ≈ 1,160 jobs/sec average. Watch the hidden trap: cron jobs cluster at :00 (midnight, 9:00 AM), creating 10–15× bursts (~15,000 triggers/sec)! Size queues and pollers for the :00 burst, not the sleepy average.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Trigger Precision",
    state: "~1s · 60s Buckets",
    tone: "warn" as const,
    note: "Divide time into 60-second buckets sub-sharded by hash(job_id) % 16. Each scheduler shard prefetches the upcoming minute into RAM (Random Access Memory) via a timing wheel, hitting ~1 second trigger precision without hammering disk.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Worker Pools",
    state: "3,500–10K Workers",
    tone: "db" as const,
    note: "Suppose an average job takes ~3 seconds of I/O (Input/Output) work. By Little's Law: 1,160 jobs/sec × 3s ≈ 3,500 concurrent tasks at steady state — scaling up to ~15,000+ concurrent slots during 9 AM bursts, split into isolated fast vs slow pools.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Lease Locks",
    state: "30s TTL · 10s Ping",
    tone: "cache" as const,
    note: "Never hold a DB transaction open while a job runs! Grant each worker a 30-second lease TTL (Time To Live) and renew via heartbeat every 10 seconds. If a worker crashes, the lease expires in ≤30s and a healthy worker safely takes over.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Dead-Letter Math",
    state: "0.1% → 100K DLQ/day",
    tone: "bad" as const,
    note: "Even at 99.9% reliability, 0.1% of 100M jobs/day = 100,000 failed jobs/day! Cap retries (e.g., 5 attempts with exponential backoff: 2s, 4s, 8s, 16s, 32s + jitter) then route poison payloads to a DLQ (Dead-Letter Queue) so retries never starve healthy jobs.",
    anchor: { x: 340, y: 254 },
  },
];

export function SchedulerSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Do the 60-second interview math: 100M jobs/day (~1,160/sec avg, ~15,000/sec at 9 AM bursts), 60-second sharded time buckets, Little&apos;s Law worker sizing, 30-second lease heartbeats, and DLQ (Dead-Letter Queue) retry budgets.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing: Bursts, Buckets, Workers &amp; Leases</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Job scheduler capacity sizing visual covering scope, 100M daily jobs with top of hour spikes, time bucket precision, worker pool sizing, lease heartbeats, and dead letter queue math">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Schedule Jobs", d: "One-off delayed + recurring cron expressions" },
                    { t: "2. DAG Workflows", d: "Multi-step chains with fan-out & join gates" },
                    { t: "3. Auto-Retries", d: "Exponential backoff + DLQ for poison jobs" },
                    { t: "4. Status & Cancel", d: "Live run history, pause, cancel & replay" },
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
                    { t: "Trigger Precision", d: "Fire within ~1–2 sec of scheduled timestamp" },
                    { t: "At-Least-Once Run", d: "Never lose a job — enforce idempotency keys" },
                    { t: "High Availability", d: "Survive scheduler, queue, or worker crashes" },
                    { t: "Tenant Isolation", d: "One huge backfill cannot starve other teams" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 100M JOBS/DAY & TOP-OF-HOUR BURST */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">100M Jobs/Day: Watch the 15× Top-of-the-Hour Cron Spike!</text>

                  {/* Average bar */}
                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#1e3568">Steady Average</text>
                  <rect x="190" y="66" width="440" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="190" y="66" width="56" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="256" y="84" fontSize="10.2" fontWeight="800" fill="#1e3568">~1,160 jobs/sec (100M ÷ 86,400s)</text>

                  {/* Peak burst bar */}
                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#a8402f">9:00:00 AM Burst</text>
                  <rect x="190" y="118" width="440" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="410" y="136" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#7c271b">
                    ~15,000 triggers/sec (13× spike when millions of crons align!)
                  </text>
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 200 132 L 620 132" />
                  </circle>

                  {/* Takeaway cards */}
                  <rect x="40" y="172" width="286" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Storage Math (~1 KB/job)</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">100M/day × 1 KB = ~100 GB/day (~3 TB/mo)</text>

                  <rect x="344" y="172" width="296" height="60" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="358" y="194" fontSize="10.6" fontWeight="800" fill="#244019">Design Consequence</text>
                  <text x="358" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Sub-shard :00 buckets + add random jitter!</text>
                </>
              )}

              {/* STEP 3: TRIGGER PRECISION & TIME BUCKETS */}
              {idx === 2 && (
                <>
                  <path d="M 164 114 L 222 114" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 454 114 L 512 114" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 164 114 L 222 114" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 454 114 L 512 114" />
                  </circle>

                  <rect x="20" y="34" width="144" height="160" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="92" y="60" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">60s DB Buckets</text>
                  {["08:59 (Done ✓)", "09:00 (Active!)", "09:01 (Next)"].map((b, bi) => (
                    <g key={b}>
                      <rect x="34" y={74 + bi * 36} width="116" height="28" rx="8" fill={bi === 1 ? "#fff3d6" : "#fff"} stroke={bi === 1 ? "#b7852b" : "#c5afe8"} strokeWidth="1.4" />
                      <text x="92" y={92 + bi * 36} textAnchor="middle" fontSize="9.4" fontWeight="800" fill={bi === 1 ? "#6b4910" : "#4f3285"}>{b}</text>
                    </g>
                  ))}

                  <rect x="222" y="34" width="232" height="160" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="338" y="60" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">In-Memory Timing Wheel</text>
                  <text x="338" y="80" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Prefetch bucket 09:00 (16 shards)</text>
                  <rect x="242" y="96" width="192" height="36" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="338" y="118" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">60 slots · 1 sec tick ✓</text>
                  <text x="338" y="156" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">O(1) fire per second · Zero DB scan</text>
                  <text x="338" y="174" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">Precision: ~1–2 seconds</text>

                  <rect x="512" y="34" width="148" height="160" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="586" y="64" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Ready Queue</text>
                  <text x="586" y="96" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Kafka / SQS</text>
                  <rect x="528" y="112" width="116" height="30" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="586" y="131" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Push at t = 09:00</text>
                  <text x="586" y="166" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Workers pull!</text>

                  <rect x="70" y="210" width="540" height="36" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                    Key Trick: Bucket Key = (minute_timestamp, hash(job_id) % 16) → eliminates single-partition hot spots!
                  </text>
                </>
              )}

              {/* STEP 4: WORKER POOLS (LITTLE'S LAW) */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Worker Pool Sizing via Little&apos;s Law (Concurrency = Rate × Duration)</text>

                  <rect x="40" y="62" width="166" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="123" y="86" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">1,160 / sec</text>
                  <text x="123" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Average arrival rate</text>

                  <text x="226" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="246" y="62" width="166" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="329" y="86" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">~3 Seconds</text>
                  <text x="329" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Avg job I/O duration</text>

                  <text x="432" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="452" y="62" width="188" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="546" y="86" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#4f3285">~3,500 Slots</text>
                  <text x="546" y="104" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f3285">Autoscale to 15K+ at peak</text>

                  <text x="40" y="150" fontSize="10.4" fontWeight="800" fill="#2a2622">Isolate into Separate Worker Pools (Bulkhead Pattern):</text>
                  {[
                    { name: "Fast I/O Pool", desc: "Webhooks & emails (<2s)", fill: "#e2f2d7", stroke: "#244019" },
                    { name: "Heavy CPU Pool", desc: "Video / ML batch (mins)", fill: "#fff3d6", stroke: "#b7852b" },
                    { name: "Backfill Pool", desc: "Low-priority catch-up", fill: "#dfebf9", stroke: "#1e3568" },
                  ].map((pool, pi) => (
                    <g key={pool.name}>
                      <rect x={40 + pi * 206} y="164" width="190" height="66" rx="12" fill={pool.fill} stroke={pool.stroke} strokeWidth="1.6" />
                      <text x={135 + pi * 206} y="191" textAnchor="middle" fontSize="11" fontWeight="800" fill={pool.stroke}>{pool.name}</text>
                      <text x={135 + pi * 206} y="211" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">{pool.desc}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 5: LEASE LOCKS & HEARTBEATS */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Lease Timeline: 30s Lease TTL + 10s Heartbeats Detect Crashes Fast</text>

                  {/* Timeline axis */}
                  <path d="M 48 112 L 626 112" stroke="#2a2622" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.4s" repeatCount="indefinite" path="M 48 112 L 626 112" />
                  </circle>

                  {[
                    { x: 48, t: "t = 0s", label: "Claim Lease", sub: "Token #7", fill: "#dfebf9", stroke: "#1e3568" },
                    { x: 196, t: "t = 10s", label: "Heartbeat ✓", sub: "+30s extend", fill: "#e2f2d7", stroke: "#244019" },
                    { x: 344, t: "t = 18s", label: "Worker Dies!", sub: "No pings", fill: "#fce0dc", stroke: "#a8402f" },
                    { x: 492, t: "t = 40s", label: "Lease Expires", sub: "Re-claim #8 ✓", fill: "#fff3d6", stroke: "#b7852b" },
                  ].map((ev) => (
                    <g key={ev.t}>
                      <rect x={ev.x} y="66" width="132" height="36" rx="9" fill={ev.fill} stroke={ev.stroke} strokeWidth="1.5" />
                      <text x={ev.x + 66} y="82" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={ev.stroke}>{ev.label}</text>
                      <text x={ev.x + 66} y="95" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">{ev.sub}</text>
                      <circle cx={ev.x + 66} cy="112" r="5" fill="#fff" stroke={ev.stroke} strokeWidth="2" />
                      <text x={ev.x + 66} y="132" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">{ev.t}</text>
                    </g>
                  ))}

                  <rect x="40" y="156" width="290" height="74" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="179" fontSize="10.6" fontWeight="800" fill="#7b2541">Fencing Token Guard</text>
                  <text x="56" y="198" fontSize="9.2" fontWeight="700" fill="#4f473f">If old Worker 1 wakes up with Token #7,</text>
                  <text x="56" y="215" fontSize="9.2" fontWeight="700" fill="#7b2541">DB rejects writes because #8 &gt; #7 ✓</text>

                  <rect x="350" y="156" width="290" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="179" fontSize="10.6" fontWeight="800" fill="#244019">Why 10s / 30s?</text>
                  <text x="366" y="198" fontSize="9.2" fontWeight="700" fill="#4f473f">Survives 2 dropped packets without false</text>
                  <text x="366" y="215" fontSize="9.2" fontWeight="700" fill="#244019">failover, yet recovers dead nodes in ≤30s!</text>
                </>
              )}

              {/* STEP 6: DEAD-LETTER QUEUE & BACKOFF MATH */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7c271b">Exponential Backoff + DLQ (Dead-Letter Queue): Contain the 0.1% Failures</text>

                  {[
                    { tryNum: "Try 1", wait: "0s", w: 68, fill: "#dfebf9", stroke: "#1e3568" },
                    { tryNum: "Try 2", wait: "+2s ± jitter", w: 118, fill: "#e2f2d7", stroke: "#244019" },
                    { tryNum: "Try 3", wait: "+8s ± jitter", w: 196, fill: "#fff3d6", stroke: "#b7852b" },
                    { tryNum: "Try 4", wait: "+32s ± jitter", w: 294, fill: "#fde9ef", stroke: "#7b2541" },
                    { tryNum: "DLQ ⚠", wait: "Park & Alert (100K/day max)", w: 420, fill: "#fce0dc", stroke: "#a8402f" },
                  ].map((b, bi) => {
                    const y = 62 + bi * 35;
                    return (
                      <g key={b.tryNum}>
                        <text x="40" y={y + 18} fontSize="10.4" fontWeight="800" fill={b.stroke}>{b.tryNum}</text>
                        <rect x="116" y={y + 2} width={b.w} height="24" rx="8" fill={b.fill} stroke={b.stroke} strokeWidth={bi === 4 ? "2" : "1.4"} />
                        <text x={128} y={y + 18} fontSize="9.4" fontWeight="800" fill={b.stroke}>{b.wait}</text>
                      </g>
                    );
                  })}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Steady</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Time Buckets</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />30s Leases</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Spikes / DLQ</span>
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
 * 3. ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Single Cron",
    state: "SPOF · Fragile",
    tone: "bad" as const,
    badge: "Single Point of Failure",
    badgeTone: "bad" as const,
    note: "Start naive: one Cron daemon polling one DB. If that box reboots at 2 AM, every scheduled job stops silently; if you add a second cron box without coordination, every job runs twice!",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "2 · Time-Bucket Queue",
    state: "Sharded Clock",
    tone: "info" as const,
    badge: "O(1) Due Lookup",
    badgeTone: "client" as const,
    note: "Partition the job table by (minute_bucket, shard_id). Instead of scanning 100M future rows, schedulers only read the current minute's tiny shard and push due jobs into a durable Ready Queue (Kafka / SQS).",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "3 · Leader Scheduler",
    state: "HA Failover",
    tone: "warn" as const,
    badge: "Zero Missed Ticks",
    badgeTone: "warn" as const,
    note: "Run multiple stateless Scheduler nodes coordinated by ZooKeeper / etcd leases (each shard has 1 active leader + hot standbys). If a leader dies mid-minute, a standby acquires the shard lease in seconds and finishes dispatching.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "4 · Lease Worker Fleet",
    state: "Pull + Heartbeat",
    tone: "ok" as const,
    badge: "30s Lease · Auto-Scale",
    badgeTone: "server" as const,
    note: "Workers pull jobs at their own pace (natural backpressure!), hold a 30s lease with 10s heartbeats, and carry an idempotency key + fencing token so duplicate deliveries never corrupt state.",
    anchor: { x: 468, y: 100 },
  },
  {
    pill: "5 · DAG State Machine",
    state: "Checkpointed Steps",
    tone: "db" as const,
    badge: "A → (B, C) → D",
    badgeTone: "db" as const,
    note: "For multi-step workflows, a durable DAG (Directed Acyclic Graph) State Machine tracks each step's status (PENDING → RUNNING → SUCCEEDED). When Step A commits its checkpoint, the engine atomically enqueues ready child steps B and C.",
    anchor: { x: 468, y: 254 },
  },
  {
    pill: "6 · Retries & DLQ",
    state: "Backoff + Replay",
    tone: "cache" as const,
    badge: "Poison-Job Guard",
    badgeTone: "cache" as const,
    note: "Failed steps re-enter a delayed time bucket with exponential backoff + jitter. After N failed attempts, poison jobs route to a DLQ (Dead-Letter Queue) with alerts and one-click replay once engineers ship a fix.",
    anchor: { x: 96, y: 254 },
  },
];

export function SchedulerArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasBuckets = idx >= 1;
  const hasLeader = idx >= 2;
  const hasWorkers = idx >= 3;
  const hasDag = idx >= 4;
  const hasDlq = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Job Scheduler architecture step by step: Single Cron → Time-Bucket Queue → HA Leader Scheduler → Pull-Based Lease Workers → DAG State Machine → Exponential Retries &amp; DLQ (Dead-Letter Queue).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: API → Leader Scheduler → Buckets / Workers / DAG</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated job scheduler architecture diagram showing Client API, Leader Scheduler, Time-Bucket Queue, Pull-Based Lease Worker Fleet, DAG State Machine, and Retries with Dead-Letter Queue">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 152 118 L 198 118" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path
                d="M 352 96 L 404 52"
                stroke={hasBuckets ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasBuckets ? "2.3" : "1.4"}
                fill="none"
              />
              <path
                d="M 352 126 L 404 130"
                stroke={hasWorkers ? "#244019" : "#d6cfc4"}
                strokeWidth={hasWorkers ? "2.3" : "1.4"}
                fill="none"
              />
              <path
                d="M 352 152 L 404 214"
                stroke={hasDag ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasDag ? "2.3" : "1.4"}
                fill="none"
              />
              {hasDlq && (
                <path
                  d="M 404 148 L 275 184 L 152 216"
                  stroke="#a8402f"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  fill="none"
                />
              )}

              {/* Animated packets */}
              <circle r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" path="M 152 118 L 198 118" />
              </circle>
              {hasBuckets && (
                <circle r="4.1" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 352 96 L 404 52" />
                </circle>
              )}
              {hasWorkers && (
                <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 352 126 L 404 130" />
                </circle>
              )}
              {hasDag && (
                <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.1s" path="M 352 152 L 404 214" />
                </circle>
              )}
              {hasDlq && (
                <circle r="4.1" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.2s" path="M 404 148 L 275 184 L 152 216" />
                </circle>
              )}

              {/* Left-Top: Clients & Schedule API */}
              <rect x="18" y="68" width="134" height="96" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="85" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Schedule API</text>
              <text x="85" y="114" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">POST /jobs · /dags</text>
              <rect x="30" y="126" width="110" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="85" y="142" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Idempotency Key</text>

              {/* Left-Bottom: Retries & DLQ (active on Step 6) */}
              <g opacity={hasDlq ? 1 : 0.32}>
                <rect
                  x="18"
                  y="182"
                  width="134"
                  height="70"
                  rx="14"
                  fill="#fce0dc"
                  stroke="#a8402f"
                  strokeWidth={idx === 5 ? "2.2" : "1.5"}
                />
                <text x="85" y="207" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">Retries &amp; DLQ</text>
                <text x="85" y="224" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Exp Backoff + Jitter</text>
                <text x="85" y="239" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#7c271b">Replay Console ✓</text>
              </g>

              {/* Center: Single Cron -> HA Leader Scheduler */}
              <rect
                x="198"
                y="62"
                width="154"
                height="112"
                rx="15"
                fill={idx === 0 ? "#fce0dc" : "#fff3d6"}
                stroke={idx === 0 ? "#a8402f" : "#b7852b"}
                strokeWidth={idx === 0 || idx === 2 ? "2.3" : "1.7"}
              />
              <text x="275" y="88" textAnchor="middle" fontSize="11.6" fontWeight="800" fill={idx === 0 ? "#7c271b" : "#6b4910"}>
                {hasLeader ? "Leader Scheduler" : "Single Cron Box"}
              </text>
              <text x="275" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                {hasLeader ? "etcd / ZK Shard Leases" : "⚠ SPOF · Crashes at 2 AM"}
              </text>
              <rect x="214" y="118" width="122" height="42" rx="9" fill="#fff" stroke={idx === 0 ? "#a8402f" : "#b7852b"} strokeWidth="1.3" />
              <text x="275" y="136" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 0 ? "#7c271b" : "#6b4910"}>
                {hasLeader ? "Leader + Hot Standby" : "1 Thread · Full DB Scan"}
              </text>
              <text x="275" y="151" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">
                {hasLeader ? "Failover in <5s ✓" : "No failover!"}
              </text>

              {/* Top-Right: Time-Bucket Queue */}
              <g opacity={hasBuckets ? 1 : 0.34}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#dfebf9"
                  stroke="#1e3568"
                  strokeWidth={idx === 1 ? "2.2" : "1.6"}
                />
                <text x="420" y="41" fontSize="11.4" fontWeight="800" fill="#1e3568">
                  Time-Bucket DB + Ready Queue
                </text>
                <text x="420" y="59" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  (minute_bucket, shard_id) → Kafka / SQS
                </text>
                <text x="420" y="74" fontSize="8.8" fontWeight="800" fill="#1e3568">
                  Absorbs 15K/s top-of-hour spikes ✓
                </text>
              </g>

              {/* Middle-Right: Lease Worker Fleet */}
              <g opacity={hasWorkers ? 1 : 0.34}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#e2f2d7"
                  stroke="#244019"
                  strokeWidth={idx === 3 ? "2.2" : "1.6"}
                />
                <text x="420" y="121" fontSize="11.4" fontWeight="800" fill="#244019">
                  Pull-Based Lease Worker Fleet
                </text>
                <text x="420" y="139" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  30s Lease · 10s Heartbeat · Fencing Token
                </text>
                <text x="420" y="154" fontSize="8.8" fontWeight="800" fill="#244019">
                  Isolated Fast / Heavy / Backfill pools ✓
                </text>
              </g>

              {/* Bottom-Right: DAG State Machine */}
              <g opacity={hasDag ? 1 : 0.34}>
                <rect
                  x="404"
                  y="178"
                  width="258"
                  height="74"
                  rx="14"
                  fill="#f2eaf9"
                  stroke="#4f3285"
                  strokeWidth={idx === 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="200" fontSize="11.2" fontWeight="800" fill="#4f3285">
                  DAG State Machine &amp; Checkpoints
                </text>
                {["Step A ✓", "Step B ▶", "Step C ⏳"].map((st, si) => (
                  <g key={st}>
                    <rect x={420 + si * 78} y="212" width="70" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                    <text x={455 + si * 78} y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">{st}</text>
                  </g>
                ))}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Time Buckets</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Leader Poller</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Lease Workers</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />DAG State</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Retries &amp; DLQ</span>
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
 * 4. TRADEOFFS — 4 CORE DECISIONS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Pull vs Push",
    state: "Pull gives backpressure",
    tone: "ok" as const,
    title: "1/4 · Pull vs Push Workers",
    sub: "Workers grab tasks only when free",
    points: [
      "Push overwhelms slow workers during 9 AM spikes",
      "Pull gives natural backpressure & easy autoscaling",
      "Workers long-poll Ready Queue when slots open",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Always prefer Pull-based workers over Push! In a Push model, a 15,000 jobs/sec burst slams overloaded workers and causes cascading timeouts. With Pull, workers only lease a new job when they have free CPU/memory slots.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Cron vs DAG",
    state: "Independent vs Chained",
    tone: "info" as const,
    title: "2/4 · Cron vs DAG Workflow",
    sub: "Stateless tick vs stateful step graph",
    points: [
      "Cron: simple recurring tick, zero parent/child state",
      "DAG: A → (B, C) → D with step checkpoints",
      "DAG resumes at Step 3 after a crash, not Step 1",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Use a lightweight Cron trigger for independent recurring jobs (nightly cache warm). Use a DAG (Directed Acyclic Graph) workflow engine whenever steps depend on prior outputs, fan out in parallel, or need per-step checkpoints.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Idempotency",
    state: "At-Least-Once Safe",
    tone: "warn" as const,
    title: "3/4 · At-Least-Once Idempotency",
    sub: "Exact-once delivery is impossible over networks",
    points: [
      "Network drops after work finishes → safe retry",
      "Pass unique idempotency_key = (job_id, step_id)",
      "Downstream DB / payment API deduplicates repeats",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Distributed queues cannot guarantee true exactly-once network execution. Instead, combine At-Least-Once delivery with an idempotency key per (job_id, step_id) so a retried payment or email never executes twice!",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Split-Brain",
    state: "Fencing Token Guard",
    tone: "db" as const,
    title: "4/4 · Split-Brain Leases",
    sub: "Stop zombie workers from corrupting state",
    points: [
      "GC (Garbage Collection) pause >30s → lease expires",
      "Worker 2 gets monotonic Fencing Token #8",
      "DB rejects stale Worker 1 writes carrying #7",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "What if Worker 1 freezes during a long GC pause, loses its 30s lease, and wakes up while Worker 2 is already running the job? Attach a strictly increasing fencing token to every lease so storage rejects stale writes from Worker 1!",
    anchor: { x: 505, y: 256 },
  },
];

export function SchedulerTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 core trade-offs interviewers probe on Job Schedulers: Pull vs Push workers, Cron vs DAG (Directed Acyclic Graph), At-Least-Once Idempotency, and Fencing Tokens against Split-Brain leases.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Scheduler &amp; Workflow Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Scheduler trade-offs spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Pull versus Push Workers, Cron versus DAG, At-Least-Once Idempotency, and Split-Brain Leases">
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
 * 5. CHOOSE — MATCH 4 REAL WORKLOADS TO THE RIGHT ENGINE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "payments",
    title: "1 · Payment Workflows",
    signal: "Reserve inventory → charge card → send receipt (must never double-charge!)",
    winner: "dag" as const,
    winnerTone: "server" as const,
    winnerLabel: "Durable DAG + Saga",
    winnerTools: "Temporal · Checkpoints · Idempotency",
    why: "Multi-step money flows need durable event-sourced state, strict idempotency keys, and compensating Saga rollbacks if Step 3 fails after Step 2 charged the card.",
    switchLater: "Keep simple fire-and-forget receipts on a lightweight delayed queue so only critical billing steps pay durable workflow overhead.",
    dagNote: "Winner! Durable checkpoints + Saga compensation",
    queueNote: "No built-in multi-step state or rollback tracking",
    cronNote: "Wrong fit: payments are event-driven, not hourly",
  },
  {
    id: "ml",
    title: "2 · ML Data Pipeline",
    signal: "Extract 5 TB → clean → train model → evaluate nightly across 40 tasks",
    winner: "dag" as const,
    winnerTone: "db" as const,
    winnerLabel: "Batch DAG Engine",
    winnerTools: "Airflow · Fan-Out · Backfill Pool",
    why: "ML (Machine Learning) pipelines have complex fan-out/fan-in dependencies and hours-long steps. A Batch DAG orchestrator tracks task lineage, retries failed partitions, and isolates heavy backfills.",
    switchLater: "Move sub-second real-time feature updates to a streaming engine (Kafka + Flink) once batch freshness is too slow.",
    dagNote: "Winner! Handles 40-step fan-out + backfills ✓",
    queueNote: "Hard to visualize dependencies or rerun Step 12",
    cronNote: "Brittle: guessing sleep timers between 40 scripts!",
  },
  {
    id: "nightly",
    title: "3 · Simple Nightly Task",
    signal: "Delete expired temp files once every night at 3:00 AM",
    winner: "cron" as const,
    winnerTone: "client" as const,
    winnerLabel: "Managed Cron + Lock",
    winnerTools: "K8s CronJob · Lease Lock · Alert",
    why: "Don't over-engineer a single independent script! A managed CronJob with a short DB lease lock (preventing overlap) and failure alert is cheap, simple, and rock-solid.",
    switchLater: "Upgrade to a DAG engine if the cleanup grows into a multi-step pipeline with cross-service dependencies.",
    dagNote: "Overkill: adds workflow cluster ops for 1 script",
    queueNote: "Extra queue plumbing not needed for 1 daily run",
    cronNote: "Winner! Simplest & cheapest with overlap lock ✓",
  },
  {
    id: "emails",
    title: "4 · Delayed Emails",
    signal: "Send 5M abandoned-cart reminders exactly 2 hours after checkout",
    winner: "queue" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Time-Bucket Queue",
    winnerTools: "Sharded Timer · Pull Workers · DLQ",
    why: "Millions of independent one-off delayed tasks fit a Time-Bucket Delayed Queue perfectly: high throughput, O(1) scheduling, automatic cancellation if the user buys early, and cheap pull workers.",
    switchLater: "Move to a durable workflow engine if onboarding drips grow into 30-day branching sequences waiting on user clicks.",
    dagNote: "Too heavy for millions of tiny 1-step reminders",
    queueNote: "Winner! Cheap, high-throughput delayed triggers ✓",
    cronNote: "Polling DB every minute for 5M rows melts indexes",
  },
] as const;

export function SchedulerChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "dag",
      label: "Durable DAG Workflow (Temporal / Airflow)",
      icon: "/icons/scheduler/dag-flow.jpg",
      y: 18,
      note: c.dagNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "dag",
    },
    {
      key: "queue",
      label: "Time-Bucket Delayed Queue + Pull Workers",
      icon: "/icons/scheduler/job-clock.jpg",
      y: 74,
      note: c.queueNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "queue",
    },
    {
      key: "cron",
      label: "Managed CronJob + Distributed Lease Lock",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.cronNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "cron",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world scheduling scenarios to the right engine in 5 seconds — knowing when to pick a full DAG (Directed Acyclic Graph) orchestrator vs a Time-Bucket Queue vs a simple Managed CronJob.
        </span>
      </div>

      <div className={s.grid4}>
        {CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning scheduler pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">{c.title}</text>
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
 * 6. INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Job Scheduler Hub: Start with sizing (100M jobs/day, ~1,160/sec avg, ~15,000/sec at 9 AM spikes), then walk the 3 branches — Reliable Time-Bucket Triggers, Safe Pull-Based Lease Workers, and DAG Checkpoints with Retries & DLQ.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Scheduler Crashes",
    say: "Point at Branch 1 (Reliable Triggers): Jobs live in a durable DB partitioned by (minute_bucket, shard_id). Each shard has a Leader Scheduler with an etcd/ZooKeeper lease — if a leader crashes mid-minute, a hot standby takes over in seconds and finishes dispatching the same bucket with zero dropped runs.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Duplicate Runs",
    say: "Point at Branch 2 (Safe Execution): Because failover and retries guarantee at-least-once delivery, every job carries an idempotency key (job_id, step_id) plus a monotonic fencing token on its lease so downstream DBs and payment APIs reject stale zombie writes and never double-execute.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Stuck Worker",
    say: "Point above Branch 2 wire: Workers pull tasks with a 30-second lease TTL (Time To Live) and renew via 10-second heartbeats. If a worker freezes or dies, heartbeats stop, the lease expires in ≤30s, and another healthy worker automatically reclaims and retries the step.",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q4 · Giant Backfill",
    say: "Point at Branch 3 (DAG & Recovery): Isolate backfills into a separate low-priority queue and worker pool with per-tenant rate limits (Bulkhead pattern). That way, replaying 10 million historical jobs never starves live 9 AM customer invoices or delays SLA-critical workflows!",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What happens if the Scheduler node crashes at 9:00 AM?",
    a: "Jobs are persisted in sharded time buckets; a hot standby acquires the etcd/ZooKeeper shard lease in seconds and dispatches every unfinished job.",
  },
  {
    tab: 2,
    q: "Q2 · How do you prevent duplicate job runs from double-charging users?",
    a: "Pair at-least-once delivery with a unique idempotency key per (job_id, step_id) and monotonic fencing tokens that block stale zombie workers.",
  },
  {
    tab: 3,
    q: "Q3 · What if a worker gets stuck or OOM-killed mid-job?",
    a: "Workers hold a 30s lease renewed by 10s heartbeats — when pings stop, the lease expires cleanly and another worker picks up the job.",
  },
  {
    tab: 4,
    q: "Q4 · How do you survive a giant 10M-job backfill without starving live jobs?",
    a: "Use separate priority queues + isolated Backfill worker pools with per-tenant token-bucket quotas so live customer jobs stay on time.",
  },
] as const;

const PITCH_30S =
  "To design a distributed Job Scheduler & Workflow engine handling 100 million jobs/day (~1,160/sec average, ~15,000/sec at top-of-the-hour bursts), I separate Timed Triggers from Step Execution. On the trigger path, jobs are stored in a durable database partitioned by (minute_bucket, shard_id) so Leader Schedulers coordinated by etcd/ZooKeeper prefetch only the current minute into an in-memory timing wheel and push due jobs into a Ready Queue with ~1-second precision. On the execution path, pull-based worker pools claim jobs with 30-second leases, 10-second heartbeats, monotonic fencing tokens, and idempotency keys so retries are safe and crashes recover fast. Finally, multi-step DAG (Directed Acyclic Graph) workflows checkpoint every step, retry transient errors with exponential backoff plus jitter, route poison jobs to a DLQ (Dead-Letter Queue), and isolate heavy backfills in low-priority pools.";

const MEMORY_PILLS = [
  "100M Jobs/day · 15K/s at :00 Spikes",
  "Time-Bucket Shards (min, hash % 16)",
  "Pull Workers > Push (Backpressure)",
  "30s Lease + 10s Heartbeat + Fencing Token",
  "At-Least-Once + Idempotency Key",
  "DAG Checkpoints · Exp Backoff · DLQ",
];

export function SchedulerInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showTrigger = idx === 0 || idx === 1;
  const showExec = idx === 0 || idx === 2 || idx === 3;
  const showDag = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Job Scheduler whiteboard: connect the core hub to Reliable Time-Bucket Triggers, Safe Pull-Based Lease Execution, and DAG (Directed Acyclic Graph) Recovery &amp; Backfill Isolation.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Job Scheduler hub to Reliable Triggers, Safe Lease Execution, and DAG Recovery with Backfill Isolation">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Job Scheduler Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/scheduler/job-clock.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Job Scheduler</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">100M/day · 15K peak</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showTrigger ? "#b7852b" : "#d6cfc4"} strokeWidth={showTrigger ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showExec ? "#244019" : "#d6cfc4"} strokeWidth={showExec ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showDag ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showDag ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showTrigger && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showExec && idx !== 3 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showDag && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Lease Heartbeat badge on Branch 2 wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 3 && (
            <g>
              <rect x="192" y="120" width="148" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                30s Lease · 10s Heartbeat
              </text>
            </g>
          )}

          {/* Branch 1: Reliable Triggers */}
          <g opacity={showTrigger ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/scheduler/job-clock.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Reliable Triggers</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Time Buckets · etcd Leader Failover</text>
          </g>

          {/* Branch 2: Safe Execution */}
          <g opacity={showExec ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/scheduler/dag-flow.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Safe Lease Execution</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Pull Fleet · Fencing Token · Idempotency</text>
          </g>

          {/* Branch 3: DAG & Recovery */}
          <g opacity={showDag ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · DAG, DLQ &amp; Backfills</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Checkpoints · Backoff · Isolated Pools</text>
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
          <span>State 100M jobs/day (~1,160/s avg, ~15K/s at :00 spikes), 60s buckets, and ~3,500+ workers.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Trigger &amp; Run</small>
          <span>Sharded time buckets + Leader Poller for triggers; Pull Workers + 30s leases for execution.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Failures</small>
          <span>Idempotency keys, fencing tokens, DAG checkpoints, exponential backoff, DLQ, and backfill pools.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I partition future jobs into sharded 60-second time buckets polled by HA leaders, use pull-based workers with 30-second leases, fencing tokens, and idempotency keys for safe at-least-once runs, and isolate heavy backfills into a separate pool.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will run a SELECT * WHERE run_at &lt;= NOW() cron query every second on one Postgres server and push jobs over HTTP for exactly-once execution.&rdquo;
        </div>
      </div>
    </div>
  );
}
