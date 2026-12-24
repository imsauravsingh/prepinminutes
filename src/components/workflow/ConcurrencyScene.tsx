"use client";

/*
 * Bespoke white-stage visual scenes for Threads & Concurrency (`os-concurrency-primitives`):
 *   1. ConcPillarsScene    (Step 1, moments: 3) — Process vs Thread, Concurrency vs Parallelism, Async Event Loop
 *   2. ConcPrimitivesScene (Step 2, moments: 7) — What, Why & Where, Mutex, Semaphore (K), Read-Write Lock, Atomic CAS, Condition Variable
 *   3. ConcBugsScene       (Step 3, moments: 6) — Race Condition, Lost Update, Deadlock Cycle, 4 Coffman Rules, Livelock/Starvation, Lock Ordering
 *   4. ConcModelsScene     (Step 4, moments: 4) — 2x2 Next-synced spotlight grid: OS Thread Pool, Event Loop, Goroutines, Lock-Free / Actor
 *   5. ConcChooseScene     (Step 5, moments: 4) — 4 real-world cases + animated winning concurrency pattern
 *   6. ConcInterviewScene  (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./ConcurrencyScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE CONCURRENCY PILLARS (moments: 3)
 * ========================================================================== */

const CONC_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Process vs Thread",
    icon: "/icons/concurrency/thread-lanes.jpg",
    badge: "1 of 3",
    meta: "Processes own isolated memory; threads share one Heap inside a process with tiny private stacks",
    heading: "Process vs Thread — At a glance",
    tag: "Memory & Isolation",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Two Processes are separate restaurant kitchens with locked pantries; Threads are multiple chefs sharing one kitchen counter and fridge.",
      },
      {
        label: "Process (isolated)",
        text: "Gets its own virtual address space, file descriptors, and Heap — one crash cannot corrupt a neighbor process, but spawning costs ~1–10 ms (milliseconds).",
      },
      {
        label: "Thread (shared Heap)",
        text: "Shares code, Heap, and open sockets with sibling threads while keeping its own Program Counter, CPU (Central Processing Unit) registers, and ~1–8 MB (Megabytes) stack.",
      },
      {
        label: "Context switch cost",
        text: "Switching threads stays in the same page table (~1–5 microseconds); switching processes flushes the TLB (Translation Lookaside Buffer) and costs more.",
      },
    ],
    pro: "Threads let one server handle many tasks and share in-memory caches at nanosecond speed without slow IPC (Inter-Process Communication).",
    con: "Shared Heap means one bug or unguarded write in Thread A can silently corrupt data read by Thread B.",
  },
  {
    id: "warn" as const,
    title: "2 · Concurrency vs Parallel",
    icon: "/icons/concurrency/mutex-gate.jpg",
    badge: "2 of 3",
    meta: "Concurrency juggles many tasks over time on 1+ cores; Parallelism executes them at the exact same instant",
    heading: "Concurrency vs Parallelism — At a glance",
    tag: "Structure vs Execution",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Concurrency is one barista alternating between steaming milk and pulling espresso; Parallelism is two baristas using two machines side by side.",
      },
      {
        label: "Concurrency (dealing with many)",
        text: "An OS (Operating System) scheduler or runtime slices time across tasks so I/O (Input/Output) waits never freeze the whole app — works even on 1 CPU (Central Processing Unit) core.",
      },
      {
        label: "Parallelism (doing many at once)",
        text: "Requires 2+ physical CPU (Central Processing Unit) cores running instructions simultaneously to finish heavy math, video encoding, or sorting faster.",
      },
      {
        label: "Why both matter",
        text: "Web APIs (Application Programming Interfaces) need Concurrency to serve 50k waiting sockets; batch compute engines need Parallelism to burn all 16 CPU cores.",
      },
    ],
    pro: "Separating these two concepts prevents throwing more OS threads at an I/O-bound bottleneck or expecting async single-thread loops to speed up heavy math.",
    con: "Adding more parallel threads past your CPU core count triggers thrashing — spending more time context-switching than doing real work.",
  },
  {
    id: "server" as const,
    title: "3 · Async Event Loop",
    icon: null,
    badge: "3 of 3",
    meta: "One non-blocking loop delegates I/O waits to the OS kernel and runs callbacks as soon as sockets respond",
    heading: "Asynchronous Event Loop — At a glance",
    tag: "Non-Blocking I/O",
    pointers: [
      {
        label: "Everyday analogy",
        text: "One fast waiter hands tickets to the kitchen and serves 20 other tables while food cooks, instead of standing frozen beside the stove.",
      },
      {
        label: "OS (Operating System) kernel poll",
        text: "Uses epoll (Linux) or kqueue (macOS) so 1 thread can monitor 100,000+ idle network sockets using only a few KB (Kilobytes) per connection.",
      },
      {
        label: "Zero lock contention",
        text: "Because user code runs one callback at a time on the single main loop, simple in-memory state avoids Mutex deadlocks entirely.",
      },
      {
        label: "The golden rule",
        text: "Never block the Event Loop! Heavy JSON parsing, crypto hashing, or image resizing must move to a worker thread pool.",
      },
    ],
    pro: "Serves tens of thousands of concurrent I/O (Input/Output) connections with tiny RAM (Random Access Memory) footprint and minimal context switches.",
    con: "A single 200 ms (millisecond) synchronous CPU (Central Processing Unit) loop stalls every other user waiting on that same Event Loop.",
  },
] as const;

export function ConcPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CONC_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CONC_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 3 building blocks of OS (Operating System) concurrency: Process vs Thread memory isolation, Concurrency vs Parallelism, and non-blocking Asynchronous Event Loops.
        </span>
      </div>

      <div className={s.grid3}>
        {CONC_PILLARS.map((t, i) => {
          const active = idx === i;
          return (
            <button
              key={t.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{t.title}</b>
                <span className={s.shapeBadge} data-tone={t.id}>{t.badge}</span>
              </div>
              {t.icon ? (
                <img src={t.icon} alt={t.title} className={s.clayIcon} />
              ) : (
                <svg className={s.inlineBadgeSvg} viewBox="0 0 70 70" role="img" aria-label="Asynchronous Event Loop circular queue badge">
                  <rect x="6" y="6" width="58" height="58" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <circle cx="35" cy="35" r="17" fill="#fff" stroke="#244019" strokeWidth="2.2" strokeDasharray="78 24" />
                  <polygon points="48,20 55,27 45,29" fill="#244019" />
                  <circle cx="35" cy="35" r="6" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="35" y="60" textAnchor="middle" fontSize="8" fontWeight="800" fill="#244019">LOOP</text>
                </svg>
              )}
              <span className={s.shapeMeta}>{t.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>

        <div className={s.miniOverviewBox}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 122" role="img" aria-label="Comparison of isolated Processes with separate heaps versus Threads sharing one Heap inside a single Process">
              {/* Wires */}
              <path d="M 118 62 L 176 62" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" fill="none" />
              <path d="M 426 62 L 484 62" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 550 62 L 598 62" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              {/* Animated dots BEFORE boxes */}
              <circle r="3.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 426 62 L 484 62" />
              </circle>
              <circle r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 550 62 L 598 62" />
              </circle>

              {/* Left: 2 Isolated Processes */}
              <rect x="14" y="14" width="280" height="96" rx="13" fill="#fff" stroke="#cdbfab" strokeWidth="1.6" />
              <text x="154" y="32" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#5b534a">
                2 Processes (Isolated RAM)
              </text>
              <rect x="26" y="42" width="94" height="56" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="73" y="64" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">Process A</text>
              <text x="73" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Own Heap</text>

              <rect x="128" y="51" width="42" height="22" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
              <text x="149" y="65" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#a8402f">IPC</text>

              <rect x="178" y="42" width="104" height="56" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="230" y="64" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">Process B</text>
              <text x="230" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Own Heap</text>

              {/* Right: 1 Process with 2 Threads sharing Heap */}
              <rect x="316" y="14" width="350" height="96" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="491" y="32" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">
                1 Process → Shared Heap + Private Thread Stacks
              </text>
              <rect x="330" y="42" width="96" height="56" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
              <text x="378" y="64" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Thread 1</text>
              <text x="378" y="80" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Own Stack</text>

              <rect x="444" y="42" width="106" height="56" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="497" y="64" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Shared Heap</text>
              <text x="497" y="80" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Needs Locks!</text>

              <rect x="568" y="42" width="86" height="56" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
              <text x="611" y="64" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Thread 2</text>
              <text x="611" y="80" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Own Stack</text>
            </svg>
          )}

          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 122" role="img" aria-label="Concurrency interleaving tasks A and B on 1 CPU core versus Parallelism running A and B simultaneously on 2 CPU cores">
              {/* Animated timeline pulses */}
              <path d="M 38 78 L 306 78" stroke="#b7852b" strokeWidth="2" fill="none" />
              <path d="M 374 58 L 642 58" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 374 92 L 642 92" stroke="#1e3568" strokeWidth="2" fill="none" />
              <circle r="3.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 38 78 L 306 78" />
              </circle>
              <circle r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 374 58 L 642 58" />
              </circle>
              <circle r="3.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 374 92 L 642 92" />
              </circle>

              {/* Left: Concurrency (1 Core Time-Slicing) */}
              <rect x="14" y="12" width="316" height="98" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="172" y="32" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">
                Concurrency (1 CPU Core · Interleaved)
              </text>
              <rect x="30" y="48" width="60" height="32" rx="8" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
              <text x="60" y="68" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">Task A</text>
              <rect x="98" y="48" width="60" height="32" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
              <text x="128" y="68" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Task B</text>
              <rect x="166" y="48" width="60" height="32" rx="8" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
              <text x="196" y="68" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">Task A</text>
              <rect x="234" y="48" width="76" height="32" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
              <text x="272" y="68" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Task B ✓</text>
              <text x="172" y="99" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">
                Rapid switching keeps both tasks making progress
              </text>

              {/* Right: Parallelism (2 Cores Simultaneous) */}
              <rect x="350" y="12" width="316" height="98" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="508" y="32" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                Parallelism (2+ CPU Cores · Simultaneous)
              </text>
              <rect x="366" y="44" width="284" height="24" rx="8" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
              <text x="508" y="60" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                Core 1: Task A running continuously →
              </text>
              <rect x="366" y="76" width="284" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.4" />
              <text x="508" y="92" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                Core 2: Task B running at the exact same instant →
              </text>
            </svg>
          )}

          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 122" role="img" aria-label="Asynchronous Event Loop offloading network I/O to OS epoll/kqueue and executing ready callbacks without blocking">
              {/* Wires */}
              <path d="M 152 60 L 236 60" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 384 44 L 466 44" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 466 80 L 384 80" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 152 60 L 236 60" />
              </circle>
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 384 44 L 466 44" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.3s" path="M 466 80 L 384 80" />
              </circle>

              {/* Incoming Sockets */}
              <rect x="16" y="20" width="136" height="80" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="84" y="52" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">10k Sockets</text>
              <text x="84" y="70" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">HTTP &amp; DB I/O</text>

              {/* Single Event Loop */}
              <rect x="236" y="16" width="148" height="88" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
              <text x="310" y="45" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">1 Event Loop</text>
              <text x="310" y="63" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Runs fast callbacks</text>
              <rect x="254" y="72" width="112" height="22" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
              <text x="310" y="86" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Never blocks ✓</text>

              {/* OS Kernel Poller */}
              <rect x="466" y="16" width="198" height="88" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="565" y="44" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">OS Kernel (epoll / kqueue)</text>
              <text x="565" y="63" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Waits for network packets</text>
              <text x="565" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Pushes ready events back ←</text>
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
 * 2. STEP 2 — SYNCHRONIZATION PRIMITIVES IN ACTION (moments: 7)
 * ========================================================================== */

const PRIMITIVE_STEPS = [
  {
    pill: "1 · What",
    state: "Guards for shared RAM",
    tone: "info" as const,
    note: "Synchronization primitives are traffic gates for shared memory. When multiple threads read and write the same Heap object, primitives coordinate who enters the Critical Section so data never corrupts.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why",
    state: "1 thread vs backend",
    tone: "warn" as const,
    note: "A single-threaded script needs zero locks. The moment a backend handles concurrent requests — sharing DB (Database) connection pools, in-memory caches, counters, or work queues — you pick the lightest primitive that keeps state safe.",
    anchor: { x: 472, y: 20 },
  },
  {
    pill: "3 · Mutex Lock",
    state: "1 slot · Exclusive owner",
    tone: "bad" as const,
    note: "A Mutex (Mutual Exclusion) lock allows only 1 thread inside the Critical Section at a time. Only the thread that locked it may unlock it — waiting threads sleep in an OS (Operating System) queue instead of burning CPU (Central Processing Unit).",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "4 · Semaphore (K)",
    state: "K = 3 permits · Pool cap",
    tone: "ok" as const,
    note: "A Counting Semaphore holds K permits (here K = 3 for a DB Connection Pool). Threads call acquire() to take a permit and release() to return it — when all 3 slots are full, Thread 4 waits cleanly until a slot opens.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "5 · RW Lock",
    state: "Many readers OR 1 writer",
    tone: "info" as const,
    note: "A Read-Write Lock (RWLock) boosts read-heavy caches: unlimited Readers (R1, R2, R3) can read shared data simultaneously, while a Writer (W1) waits for active readers to finish and then takes exclusive access.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "6 · Atomic CAS",
    state: "Lock-free CPU instruction",
    tone: "db" as const,
    note: "Atomic CAS (Compare-And-Swap) is a single hardware CPU (Central Processing Unit) instruction: if memory still equals expected (10), swap to 11 atomically! Thread A succeeds in ~10 ns (nanoseconds); Thread B sees mismatch and retries without OS lock sleep.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "7 · Cond Var",
    state: "wait() & signal() · Zero spin",
    tone: "warn" as const,
    note: "A Condition Variable lets a Consumer call wait(mutex) — atomically releasing the Mutex and sleeping until a Producer pushes an item and calls signal(). Always check the condition inside a while-loop to guard against spurious wakeups!",
    anchor: { x: 340, y: 24 },
  },
];

export function ConcPrimitivesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PRIMITIVE_STEPS.length - 1);
  const step = PRIMITIVE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "Synchronization Primitives: Traffic Gates for RAM"
      : idx === 1
        ? "Why Primitives Exist & Where They Live"
        : idx === 2
          ? "Mutex Lock: Strict 1-Slot Ownership"
          : idx === 3
            ? "Counting Semaphore: K = 3 Permits"
            : idx === 4
              ? "Read-Write Lock: Shared Reads vs Exclusive Write"
              : idx === 5
                ? "Atomic CAS (Compare-And-Swap): Lock-Free Hardware"
                : "Condition Variable: Sleep Until Signaled";

  const stageBadgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 2
          ? "bad"
          : idx === 3
            ? "server"
            : idx === 4
              ? "client"
              : idx === 5
                ? "db"
                : "warn";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          See all 5 core OS (Operating System) synchronization primitives side by side: Mutex (1 slot), Semaphore (K permits), Read-Write Lock, Atomic CAS (Compare-And-Swap), and Condition Variable.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Synchronization primitives diagram illustrating Mutex, Semaphore, Read-Write Lock, Atomic Compare-And-Swap, and Condition Variable">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT ARE PRIMITIVES */}
              {idx === 0 && (
                <>
                  <path d="M 186 72 L 266 116" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 186 122 L 266 122" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 186 172 L 266 128" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 414 122 L 484 122" stroke="#244019" strokeWidth="2.6" fill="none" />

                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 186 72 L 266 116" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 414 122 L 484 122" />
                  </circle>

                  {/* Left: Threads */}
                  <rect x="20" y="34" width="166" height="176" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="103" y="58" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Concurrent Threads</text>
                  {["Thread 1 · Write", "Thread 2 · Read", "Thread 3 · Write"].map((label, ti) => (
                    <g key={label}>
                      <rect x="36" y={72 + ti * 42} width="134" height="30" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="103" y={91 + ti * 42} textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">{label}</text>
                    </g>
                  ))}

                  {/* Center: Primitive Gate */}
                  <rect x="266" y="48" width="148" height="148" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
                  <image href="/icons/concurrency/mutex-gate.jpg" x="306" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Primitive Gate</text>
                  <text x="340" y="159" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Mutex · Sem · CAS</text>
                  <text x="340" y="176" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Controls entry ✓</text>

                  {/* Right: Critical Section */}
                  <rect x="484" y="42" width="176" height="160" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="572" y="70" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Critical Section</text>
                  <text x="572" y="88" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Shared Heap Memory</text>
                  <rect x="504" y="104" width="136" height="36" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="572" y="126" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">balance = $120</text>
                  <rect x="504" y="150" width="136" height="34" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="572" y="171" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Zero torn writes ✓</text>

                  <rect x="136" y="222" width="408" height="28" rx="12" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.4" />
                  <text x="340" y="240" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    Rule: Guard every shared mutable variable — or avoid sharing it at all!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 92 L 284 92" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 92 L 284 92" />
                  </circle>
                  <text x="255" y="80" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Scale →</text>

                  <rect x="20" y="20" width="206" height="148" rx="14" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.8" />
                  <image href="/icons/concurrency/thread-lanes.jpg" x="95" y="30" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="104" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#2a2622">1-Thread Script</text>
                  <text x="123" y="121" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">Runs 1 line at a time</text>
                  <rect x="42" y="133" width="162" height="24" rx="10" fill="#fff" stroke="#cdbfab" strokeWidth="1.3" />
                  <text x="123" y="149" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6f665c">Zero locks needed</text>

                  <rect x="284" y="20" width="376" height="148" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="472" y="43" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    Multi-Thread Backend → Pick the Right Gate!
                  </text>
                  <text x="472" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Real systems use different primitives for each shared resource:
                  </text>

                  <rect x="302" y="72" width="164" height="36" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="384" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">Account Balance</text>
                  <text x="384" y="101" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">1 writer at a time → Mutex</text>

                  <rect x="478" y="72" width="164" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="560" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">DB Connection Pool</text>
                  <text x="560" y="101" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Cap at K slots → Semaphore</text>

                  <rect x="302" y="118" width="164" height="36" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="384" y="134" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Config Cache (99% R)</text>
                  <text x="384" y="147" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Many readers → RWLock</text>

                  <rect x="478" y="118" width="164" height="36" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="560" y="134" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Metrics Counter</text>
                  <text x="560" y="147" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">1 integer → Atomic CAS</text>

                  <rect x="20" y="182" width="640" height="70" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="32" y="192" width="146" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="105" y="205" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">GOLDEN RULE</text>
                  <text x="190" y="205" fontSize="9.4" fontWeight="700" fill="#5b534a">Keep Critical Sections tiny and never hold locks during network I/O!</text>
                  <rect x="32" y="218" width="616" height="24" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="234" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Lightest → Heaviest: Atomic CAS (~10 ns) → RWLock / Mutex (~50 ns) → Condition Variable / Semaphore
                  </text>
                </>
              )}

              {/* STEP 3: MUTEX LOCK (1 SLOT) */}
              {idx === 2 && (
                <>
                  <path d="M 190 78 L 284 114" stroke="#244019" strokeWidth="2.5" fill="none" />
                  <path d="M 190 132 L 270 132" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
                  <path d="M 190 184 L 270 150" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
                  <path d="M 396 122 L 478 122" stroke="#244019" strokeWidth="2.6" fill="none" />

                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 190 78 L 284 114 L 396 122 L 478 122" />
                  </circle>

                  {/* Left: Waiting Threads */}
                  <rect x="20" y="34" width="170" height="190" rx="14" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.6" />
                  <text x="105" y="56" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2a2622">Threads Requesting</text>
                  <rect x="34" y="66" width="142" height="34" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="105" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Thread A · LOCKED ✓</text>
                  <rect x="34" y="114" width="142" height="34" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="105" y="135" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">Thread B · Sleeping</text>
                  <rect x="34" y="162" width="142" height="34" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="105" y="183" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">Thread C · Sleeping</text>

                  {/* Center: 1-Slot Mutex Gate */}
                  <rect x="274" y="24" width="132" height="196" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="340" y="48" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">MUTEX GATE</text>
                  <text x="340" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">Strict 1-Slot Lock</text>
                  <rect x="292" y="82" width="96" height="68" rx="12" fill="#fff" stroke="#244019" strokeWidth="2" />
                  <text x="340" y="109" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">SLOT 1 / 1</text>
                  <text x="340" y="128" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">Owner: A</text>
                  <rect x="288" y="166" width="104" height="38" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="183" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Only Owner A</text>
                  <text x="340" y="196" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">can unlock()!</text>

                  {/* Right: Critical Section */}
                  <rect x="478" y="46" width="182" height="152" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="569" y="74" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Critical Section</text>
                  <rect x="498" y="90" width="142" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="569" y="109" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">Thread A edits</text>
                  <text x="569" y="125" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">balance -= $50</text>
                  <text x="569" y="160" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Unlock wakes Thread B</text>
                  <text x="569" y="176" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Zero busy-wait CPU ✓</text>

                  <rect x="130" y="232" width="420" height="24" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="248" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Mutex = Ownership (only the locker unlocks) · 1 thread at a time
                  </text>
                </>
              )}

              {/* STEP 4: SEMAPHORE (K = 3 SLOTS) */}
              {idx === 3 && (
                <>
                  <path d="M 184 72 L 260 72" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 184 116 L 260 116" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 184 160 L 260 160" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 184 204 L 254 204" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  <path d="M 426 116 L 494 116" stroke="#244019" strokeWidth="2.5" fill="none" />

                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 184 72 L 260 72" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 184 116 L 260 116" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 184 160 L 260 160" />
                  </circle>

                  {/* Left: 4 Threads */}
                  <rect x="18" y="34" width="166" height="196" rx="14" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.6" />
                  <text x="101" y="54" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">4 Workers</text>
                  {[
                    { label: "T1 · acquire() ✓", ok: true },
                    { label: "T2 · acquire() ✓", ok: true },
                    { label: "T3 · acquire() ✓", ok: true },
                    { label: "T4 · Blocked (0 left)", ok: false },
                  ].map((w, wi) => (
                    <g key={w.label}>
                      <rect
                        x="30"
                        y={60 + wi * 42}
                        width="142"
                        height="30"
                        rx="9"
                        fill={w.ok ? "#e2f2d7" : "#fce0dc"}
                        stroke={w.ok ? "#244019" : "#a8402f"}
                        strokeWidth="1.4"
                      />
                      <text x="101" y={79 + wi * 42} textAnchor="middle" fontSize="9.4" fontWeight="800" fill={w.ok ? "#244019" : "#a8402f"}>
                        {w.label}
                      </text>
                    </g>
                  ))}

                  {/* Center: 3-Slot Semaphore */}
                  <rect x="260" y="24" width="166" height="206" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="343" y="46" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">SEMAPHORE (K = 3)</text>
                  <text x="343" y="61" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Permits available: 0 / 3</text>
                  {["Permit 1 · Held by T1", "Permit 2 · Held by T2", "Permit 3 · Held by T3"].map((slot, si) => (
                    <g key={slot}>
                      <rect x="276" y={72 + si * 44} width="134" height="34" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                      <text x="343" y={93 + si * 44} textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">{slot}</text>
                    </g>
                  ))}
                  <text x="343" y="218" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">
                    Any thread may release()!
                  </text>

                  {/* Right: DB Pool */}
                  <rect x="494" y="48" width="168" height="148" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="578" y="76" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">DB Pool (Max 3)</text>
                  <text x="578" y="95" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Protects downstream</text>
                  <text x="578" y="110" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">from overload</text>
                  <rect x="512" y="126" width="132" height="50" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="578" y="147" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">When T1 finishes:</text>
                  <text x="578" y="164" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">release() → T4 enters</text>

                  <rect x="132" y="236" width="416" height="22" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="250" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                    Semaphore = Signaling &amp; Rate-Limiting (K permits, no single-thread owner)
                  </text>
                </>
              )}

              {/* STEP 5: READ-WRITE LOCK */}
              {idx === 4 && (
                <>
                  <path d="M 186 64 L 274 64" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 186 96 L 274 96" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 186 128 L 274 128" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 186 196 L 266 196" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 412 96 L 492 96" stroke="#244019" strokeWidth="2.6" fill="none" />

                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 186 64 L 274 64" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.6s" path="M 186 96 L 274 96" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-1.0s" path="M 186 128 L 274 128" />
                  </circle>

                  {/* Left: 3 Readers + 1 Writer */}
                  <rect x="20" y="34" width="166" height="114" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="103" y="54" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Concurrent Readers</text>
                  {["Reader 1 · Active ✓", "Reader 2 · Active ✓", "Reader 3 · Active ✓"].map((r, ri) => (
                    <g key={r}>
                      <rect x="34" y={62 + ri * 26} width="138" height="20" rx="7" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                      <text x="103" y={75 + ri * 26} textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">{r}</text>
                    </g>
                  ))}

                  <rect x="20" y="164" width="166" height="60" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="103" y="188" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">Writer 1 (Exclusive)</text>
                  <text x="103" y="208" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">Waits for readers = 0</text>

                  {/* Center: RWLock Controller */}
                  <rect x="274" y="24" width="138" height="200" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />
                  <text x="343" y="48" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">RWLock Gate</text>
                  <rect x="290" y="62" width="106" height="72" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="343" y="86" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">READ MODE</text>
                  <text x="343" y="104" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">readers = 3</text>
                  <text x="343" y="121" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">All pass together ✓</text>

                  <rect x="290" y="148" width="106" height="62" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.4" strokeDasharray="4 3" />
                  <text x="343" y="172" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">WRITE LANE</text>
                  <text x="343" y="192" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Exclusive (1 only)</text>

                  {/* Right: Read-Heavy Cache */}
                  <rect x="492" y="42" width="170" height="162" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="577" y="70" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">In-Memory Cache</text>
                  <rect x="510" y="84" width="134" height="46" rx="10" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="577" y="104" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">95% Reads · 5% Writes</text>
                  <text x="577" y="120" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">High read throughput ✓</text>
                  <rect x="510" y="142" width="134" height="46" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="577" y="161" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Watch out: writer</text>
                  <text x="577" y="176" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">starvation if unfair!</text>

                  <rect x="138" y="234" width="404" height="22" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="249" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Many readers share safely · A writer gets exclusive access once readers drain
                  </text>
                </>
              )}

              {/* STEP 6: ATOMIC CAS (COMPARE-AND-SWAP) */}
              {idx === 5 && (
                <>
                  <path d="M 190 86 L 262 110" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 190 176 L 262 148" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 432 126 L 496 126" stroke="#4f3285" strokeWidth="2.5" fill="none" />

                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 190 86 L 262 110" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.0s" path="M 190 176 L 262 148" />
                  </circle>

                  {/* Thread A wins CAS */}
                  <rect x="18" y="42" width="172" height="78" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="104" y="65" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Thread A · CAS</text>
                  <text x="104" y="84" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">expect = 10 → new = 11</text>
                  <text x="104" y="103" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Match! Swapped ✓</text>

                  {/* Thread B retries */}
                  <rect x="18" y="138" width="172" height="78" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="104" y="161" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Thread B · CAS</text>
                  <text x="104" y="180" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">expect = 10 → sees 11!</text>
                  <text x="104" y="199" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Mismatch → Retry 11→12</text>

                  {/* Center: CPU Atomic Instruction */}
                  <rect x="262" y="24" width="170" height="198" rx="16" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="347" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">CPU Hardware CAS</text>
                  <text x="347" y="64" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">1 indivisible instruction</text>
                  <rect x="278" y="78" width="138" height="62" rx="11" fill="#fff" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="347" y="99" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">if (*ptr == expected)</text>
                  <text x="347" y="116" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">*ptr = new_val</text>
                  <text x="347" y="131" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f3285">else return false</text>

                  <rect x="278" y="154" width="138" height="52" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="347" y="175" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Zero OS Lock Sleep</text>
                  <text x="347" y="192" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">~10 ns (nanoseconds)</text>

                  {/* Right: Atomic Counter */}
                  <rect x="496" y="54" width="166" height="142" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="579" y="84" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">AtomicInt</text>
                  <rect x="516" y="98" width="126" height="44" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="579" y="125" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#244019">10 → 11 → 12 ✓</text>
                  <text x="579" y="164" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">No lost updates</text>
                  <text x="579" y="180" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">No deadlocks possible</text>

                  <rect x="132" y="232" width="416" height="24" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="340" y="248" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">
                    Lock-free foundation for AtomicInteger, Go sync/atomic, and Rust AtomicU64
                  </text>
                </>
              )}

              {/* STEP 7: CONDITION VARIABLE */}
              {idx === 6 && (
                <>
                  <path d="M 184 92 L 266 92" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 414 92 L 496 92" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 102 152 L 102 200 L 578 200 L 578 152" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 184 92 L 266 92" />
                  </circle>
                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.8s" path="M 102 152 L 102 200 L 578 200 L 578 152" />
                  </circle>

                  {/* Producer */}
                  <rect x="20" y="34" width="164" height="118" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="102" y="60" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Producer</text>
                  <text x="102" y="80" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">1. lock(mutex)</text>
                  <text x="102" y="98" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">2. queue.push(job)</text>
                  <rect x="36" y="110" width="132" height="28" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="102" y="128" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">3. cond.signal() 🔔</text>

                  {/* Shared Queue + Mutex */}
                  <rect x="266" y="24" width="148" height="134" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="340" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Bounded Queue</text>
                  <text x="340" y="64" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Guarded by Mutex</text>
                  <rect x="284" y="76" width="112" height="36" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="98" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">[ Job #42 ]</text>
                  <text x="340" y="132" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Condition Variable</text>
                  <text x="340" y="146" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Wait Queue</text>

                  {/* Consumer */}
                  <rect x="496" y="34" width="164" height="118" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="578" y="60" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Consumer</text>
                  <text x="578" y="80" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">while (queue.empty())</text>
                  <text x="578" y="98" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">cond.wait(mutex)</text>
                  <rect x="512" y="110" width="132" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="578" y="128" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Wakes → pops Job ✓</text>

                  {/* Signal banner */}
                  <rect x="196" y="186" width="288" height="28" rx="12" fill="#fff" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="204" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    signal() wakes sleeping Consumer — 0% wasted CPU!
                  </text>

                  <rect x="108" y="228" width="464" height="26" rx="11" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <text x="340" y="245" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">
                    Always wrap wait() in a while-loop (never an if) to handle spurious wakeups safely!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Synchronization primitive steps">
                {PRIMITIVE_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Mutex / Blocked</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Permitted / Safe</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Shared Readers / Threads</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Atomic CAS</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {PRIMITIVE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — CONCURRENCY BUGS & DEADLOCK FIXES (moments: 6)
 * ========================================================================== */

const BUG_STEPS = [
  {
    pill: "1 · Race Condition",
    state: "Scheduler-dependent bug",
    tone: "warn" as const,
    note: "A Race Condition happens when two threads access shared mutable state without synchronization and the final answer depends on which thread wins the OS (Operating System) scheduler race — passing on your laptop, failing in production!",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "2 · Lost Update",
    state: "11 instead of 12!",
    tone: "bad" as const,
    note: "Classic Lost Update: count = 10. Both Thread A and Thread B read 10 before either writes back. Thread A writes 11, then Thread B overwrites 11 — final count is 11 instead of 12! One increment vanished silently.",
    anchor: { x: 340, y: 22 },
  },
  {
    pill: "3 · Deadlock Cycle",
    state: "Circular wait · Frozen",
    tone: "bad" as const,
    note: "Deadlock: Thread A acquires Lock 1 and waits for Lock 2, while Thread B acquires Lock 2 and waits for Lock 1. Neither thread can ever release what it holds — both freeze forever until killed.",
    anchor: { x: 340, y: 22 },
  },
  {
    pill: "4 · 4 Coffman Rules",
    state: "Break any 1 to fix",
    tone: "info" as const,
    note: "Deadlock ONLY occurs when all 4 Coffman conditions hold at once: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, and (4) Circular Wait. Break just ONE condition and deadlock becomes mathematically impossible!",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "5 · Livelock/Starve",
    state: "Busy spinning vs ignored",
    tone: "warn" as const,
    note: "Livelock: two threads stay active and keep backing off for each other (like two people sidestepping in a hallway) — 100% CPU (Central Processing Unit), 0 progress. Starvation: a low-priority thread waits forever while high-priority threads keep cutting the line.",
    anchor: { x: 340, y: 22 },
  },
  {
    pill: "6 · Lock Ordering",
    state: "Breaks Circular Wait ✓",
    tone: "ok" as const,
    note: "Production fix: enforce a Global Lock Order (every thread MUST acquire Lock 1 before Lock 2, e.g., sorted by account_id). Add try_lock timeouts and randomized backoff to eliminate Livelock too!",
    anchor: { x: 340, y: 22 },
  },
];

export function ConcBugsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BUG_STEPS.length - 1);
  const step = BUG_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "Race Condition: Unsynchronized Shared State"
      : idx === 1
        ? "Lost Update: count = count + 1 Interleaving"
        : idx === 2
          ? "Classic Deadlock: Lock 1 ↔ Lock 2 Cycle"
          : idx === 3
            ? "The 4 Coffman Deadlock Conditions"
            : idx === 4
              ? "Livelock vs Starvation"
              : "Deadlock Fix: Global Lock Ordering";

  const stageBadgeTone =
    idx === 0 ? "warn" : idx === 1 || idx === 2 ? "bad" : idx === 3 ? "client" : idx === 4 ? "warn" : "server";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Spot and fix the 4 deadliest concurrency bugs: Race Conditions &amp; Lost Updates, Circular-Wait Deadlocks (and the 4 Coffman rules), Livelock/Starvation, and Global Lock Ordering.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Concurrency bugs diagram showing Race Condition, Lost Update 11 instead of 12, Deadlock cycle, 4 Coffman rules, Livelock versus Starvation, and Global Lock Ordering fix">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: RACE CONDITION */}
              {idx === 0 && (
                <>
                  <path d="M 190 80 L 290 120" stroke="#1e3568" strokeWidth="2.5" fill="none" />
                  <path d="M 190 176 L 290 136" stroke="#a8402f" strokeWidth="2.5" fill="none" />
                  <path d="M 454 128 L 516 128" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />

                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 190 80 L 290 120" />
                  </circle>
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path="M 190 176 L 290 136" />
                  </circle>

                  <rect x="20" y="42" width="170" height="74" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="105" y="70" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Thread A</text>
                  <text x="105" y="90" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">if (stock &gt; 0) buy()</text>

                  <rect x="20" y="140" width="170" height="74" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="105" y="168" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Thread B</text>
                  <text x="105" y="188" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">if (stock &gt; 0) buy()</text>

                  {/* Center: Unprotected Shared State */}
                  <rect x="290" y="54" width="164" height="148" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" strokeDasharray="5 3" />
                  <text x="372" y="84" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Shared Memory</text>
                  <text x="372" y="102" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">NO LOCK!</text>
                  <rect x="308" y="114" width="128" height="36" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="372" y="136" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">stock = 1</text>
                  <text x="372" y="174" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6b4910">Both see stock = 1!</text>

                  {/* Right: Unpredictable Outcome */}
                  <rect x="516" y="64" width="146" height="128" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="589" y="94" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">Oversold! ✕</text>
                  <text x="589" y="116" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">stock = -1</text>
                  <text x="589" y="142" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Passes 99% locally,</text>
                  <text x="589" y="158" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">breaks under load!</text>

                  <rect x="134" y="226" width="412" height="26" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="243" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">
                    Check-Then-Act without a Mutex or Atomic CAS creates a classic Race Condition
                  </text>
                </>
              )}

              {/* STEP 2: LOST UPDATE (count = count + 1 -> 11 instead of 12) */}
              {idx === 1 && (
                <>
                  {/* Timeline crossing wires */}
                  <path d="M 152 78 L 288 78 L 418 78" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 152 158 L 288 158 L 418 158" stroke="#a8402f" strokeWidth="2.3" fill="none" />
                  <path d="M 418 78 L 516 112" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 418 158 L 516 132" stroke="#a8402f" strokeWidth="2.2" fill="none" />

                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.0s" repeatCount="indefinite" begin="-0.2s" path="M 152 78 L 418 78 L 516 112" />
                  </circle>
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.0s" repeatCount="indefinite" begin="-0.9s" path="M 152 158 L 418 158 L 516 132" />
                  </circle>

                  {/* Top lane: Thread A */}
                  <rect x="18" y="42" width="134" height="72" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="85" y="70" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Thread A</text>
                  <text x="85" y="90" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">count = count + 1</text>

                  <rect x="178" y="54" width="108" height="46" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="232" y="74" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">t1: Read 10</text>
                  <text x="232" y="90" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">regA = 10 + 1</text>

                  <rect x="312" y="54" width="108" height="46" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="366" y="74" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">t3: Write 11</text>
                  <text x="366" y="90" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">count ← 11</text>

                  {/* Bottom lane: Thread B */}
                  <rect x="18" y="122" width="134" height="72" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="85" y="150" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">Thread B</text>
                  <text x="85" y="170" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">count = count + 1</text>

                  <rect x="206" y="134" width="108" height="46" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="260" y="154" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">t2: Read 10!</text>
                  <text x="260" y="170" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">regB = 10 + 1</text>

                  <rect x="340" y="134" width="108" height="46" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="394" y="154" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">t4: Write 11</text>
                  <text x="394" y="170" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">Overwrites A!</text>

                  {/* Right: Final Shared Count Box */}
                  <rect x="504" y="48" width="158" height="142" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="583" y="76" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Shared count</text>
                  <text x="583" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Started at: 10</text>
                  <rect x="520" y="106" width="126" height="44" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="583" y="127" textAnchor="middle" fontSize="12" fontWeight="900" fill="#a8402f">Final = 11 ✕</text>
                  <text x="583" y="143" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Expected: 12!</text>
                  <text x="583" y="174" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">1 update lost forever</text>

                  <rect x="114" y="216" width="452" height="32" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="340" y="236" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Fix: Wrap count++ in a Mutex or use an Atomic CAS increment → Guaranteed 12 ✓
                  </text>
                </>
              )}

              {/* STEP 3: DEADLOCK CYCLE */}
              {idx === 2 && (
                <>
                  {/* Circular wait arrows */}
                  <path d="M 192 66 L 488 66" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 192 178 L 488 178" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 192 90 L 488 158" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />
                  <path d="M 488 90 L 192 158" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />

                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.0s" repeatCount="indefinite" begin="-0.3s" path="M 192 90 L 488 158" />
                  </circle>
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.0s" repeatCount="indefinite" begin="-1.3s" path="M 488 90 L 192 158" />
                  </circle>

                  {/* Top-Left: Thread A */}
                  <rect x="20" y="34" width="172" height="72" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="106" y="62" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Thread A</text>
                  <text x="106" y="82" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Holds Lock 1 · Wants Lock 2</text>

                  {/* Top-Right: Lock 1 */}
                  <rect x="488" y="34" width="172" height="72" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="574" y="62" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">🔒 Lock 1</text>
                  <text x="574" y="82" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Owned by Thread A</text>

                  {/* Bottom-Left: Thread B */}
                  <rect x="20" y="142" width="172" height="72" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="106" y="170" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">Thread B</text>
                  <text x="106" y="190" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Holds Lock 2 · Wants Lock 1</text>

                  {/* Bottom-Right: Lock 2 */}
                  <rect x="488" y="142" width="172" height="72" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="574" y="170" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">🔒 Lock 2</text>
                  <text x="574" y="190" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Owned by Thread B</text>

                  {/* Center Deadlock Badge */}
                  <rect x="268" y="96" width="144" height="54" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.1" />
                  <text x="340" y="119" textAnchor="middle" fontSize="11.4" fontWeight="900" fill="#a8402f">DEADLOCK ⛔</text>
                  <text x="340" y="137" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">Cycle: A → L2 → B → L1</text>

                  <rect x="134" y="228" width="412" height="24" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="244" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">
                    Both threads sleep forever — 0% CPU used, but requests time out indefinitely!
                  </text>
                </>
              )}

              {/* STEP 4: 4 COFFMAN CONDITIONS */}
              {idx === 3 && (
                <>
                  {[
                    {
                      x: 20,
                      y: 20,
                      fill: "#dfebf9",
                      stroke: "#1e3568",
                      title: "1 · Mutual Exclusion",
                      desc: "At least 1 resource can only be held by 1 thread at a time.",
                      fix: "Break via: Immutable data or Atomic CAS",
                    },
                    {
                      x: 348,
                      y: 20,
                      fill: "#fff3d6",
                      stroke: "#b7852b",
                      title: "2 · Hold and Wait",
                      desc: "A thread holds Lock 1 while blocking to acquire Lock 2.",
                      fix: "Break via: Acquire all locks atomically at once",
                    },
                    {
                      x: 20,
                      y: 124,
                      fill: "#f2eaf9",
                      stroke: "#4f3285",
                      title: "3 · No Preemption",
                      desc: "The OS cannot forcibly steal a lock from a holding thread.",
                      fix: "Break via: try_lock() with timeout & release",
                    },
                    {
                      x: 348,
                      y: 124,
                      fill: "#fce0dc",
                      stroke: "#a8402f",
                      title: "4 · Circular Wait",
                      desc: "A waits for B's lock while B waits for A's lock in a ring.",
                      fix: "Break via: Global Lock Ordering (easiest fix!)",
                    },
                  ].map((c) => (
                    <g key={c.title}>
                      <rect x={c.x} y={c.y} width="312" height="92" rx="14" fill={c.fill} stroke={c.stroke} strokeWidth="1.8" />
                      <text x={c.x + 16} y={c.y + 26} fontSize="11.6" fontWeight="800" fill={c.stroke}>{c.title}</text>
                      <text x={c.x + 16} y={c.y + 46} fontSize="9.2" fontWeight="700" fill="#2a2622">{c.desc}</text>
                      <rect x={c.x + 14} y={c.y + 58} width="284" height="24" rx="9" fill="#fff" stroke={c.stroke} strokeWidth="1.2" />
                      <text x={c.x + 156} y={c.y + 74} textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">{c.fix}</text>
                    </g>
                  ))}

                  <rect x="98" y="228" width="484" height="26" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="245" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    All 4 Coffman conditions must hold for Deadlock → Break ANY 1 and Deadlock vanishes!
                  </text>
                </>
              )}

              {/* STEP 5: LIVELOCK VS STARVATION */}
              {idx === 4 && (
                <>
                  {/* Livelock side */}
                  <rect x="20" y="22" width="310" height="196" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="175" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Livelock (100% CPU · 0 Progress)</text>
                  <text x="175" y="66" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Two polite threads keep backing off together</text>

                  <path d="M 88 122 L 262 122" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="4 4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 96 122 L 156 122 L 96 122" />
                  </circle>
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 254 122 L 194 122 L 254 122" />
                  </circle>

                  <rect x="40" y="88" width="102" height="58" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="91" y="112" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Thread A</text>
                  <text x="91" y="130" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Step left → right</text>

                  <rect x="208" y="88" width="102" height="58" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="259" y="112" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Thread B</text>
                  <text x="259" y="130" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Step left → right</text>

                  <rect x="40" y="164" width="270" height="38" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="175" y="187" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Fix: Add randomized exponential backoff ✓
                  </text>

                  {/* Starvation side */}
                  <rect x="350" y="22" width="310" height="196" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="505" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Starvation (Stuck Forever)</text>
                  <text x="505" y="66" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">High-priority tasks keep cutting the queue</text>

                  <rect x="370" y="84" width="270" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="505" y="102" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">High-Priority Readers → Always Run ✓</text>

                  <rect x="370" y="120" width="270" height="32" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.6" strokeDasharray="4 3" />
                  <text x="505" y="140" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">Low-Priority Writer → Waiting 60s... ✕</text>

                  <rect x="370" y="164" width="270" height="38" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="505" y="187" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Fix: Fair FIFO (First In, First Out) lock / aging ✓
                  </text>

                  <rect x="128" y="230" width="424" height="24" rx="11" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <text x="340" y="246" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">
                    Deadlock = sleeping forever · Livelock = retrying forever · Starvation = ignored forever
                  </text>
                </>
              )}

              {/* STEP 6: GLOBAL LOCK ORDERING FIX */}
              {idx === 5 && (
                <>
                  <path d="M 188 74 L 266 74 L 414 74 L 492 74" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 188 164 L 266 164" stroke="#1e3568" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 414 164 L 492 164" stroke="#1e3568" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.3s" path="M 188 74 L 492 74" />
                  </circle>

                  {/* Top lane: Thread A acquires Lock 1 -> Lock 2 -> Done */}
                  <rect x="20" y="40" width="168" height="68" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="104" y="68" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Thread A</text>
                  <text x="104" y="88" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Order: Lock 1 → Lock 2</text>

                  <rect x="266" y="44" width="148" height="60" rx="12" fill="#fff3d6" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="70" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">1st: 🔒 Lock 1</text>
                  <text x="340" y="89" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Acquired by A ✓</text>

                  <rect x="492" y="44" width="168" height="60" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="576" y="70" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">2nd: 🔒 Lock 2</text>
                  <text x="576" y="89" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Finishes &amp; unlocks ✓</text>

                  {/* Bottom lane: Thread B follows SAME order */}
                  <rect x="20" y="130" width="168" height="68" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="104" y="158" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Thread B</text>
                  <text x="104" y="178" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Same: Lock 1 → Lock 2</text>

                  <rect x="266" y="134" width="148" height="60" rx="12" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="340" y="160" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Waits for Lock 1</text>
                  <text x="340" y="179" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Holds ZERO locks!</text>

                  <rect x="492" y="134" width="168" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="576" y="160" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Runs Next Cleanly</text>
                  <text x="576" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Zero cycle possible ✓</text>

                  <rect x="76" y="216" width="528" height="34" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="237" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    Sort locks by canonical ID (min(from_id, to_id) first) → Circular Wait is impossible ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Concurrency bug steps">
                {BUG_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Bug / Deadlock</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Shared State / Contention</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Safe Fix</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BUG_STEPS.map((st, i) => (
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
 * 4. STEP 4 — FOUR CONCURRENCY MODELS (2x2 Next-Synced Spotlight, moments: 4)
 * ========================================================================== */

const MODEL_CARDS = [
  {
    pill: "1/4 · OS Thread Pool",
    state: "1:1 Kernel Threads",
    tone: "info" as const,
    x: 20,
    y: 52,
    fill: "#dfebf9",
    stroke: "#1e3568",
    anchor: { x: 176, y: 52 },
    title: "1/4 · OS Thread Pool",
    stack: "Java · C++ · Python ThreadPool",
    bullets: [
      "1:1 mapped to OS (Operating System) kernel threads",
      "~1–8 MB (Megabytes) stack per thread · True multi-core CPU",
      "Best for: CPU-bound compute & moderate blocking I/O",
    ],
    note: "OS (Operating System) Thread Pools reuse a fixed set of kernel threads (for example, 16–200 threads) so you get true multi-core CPU (Central Processing Unit) parallelism without paying spawn cost per request. Avoid spawning 100k OS threads — stack RAM (Random Access Memory) and context switches explode.",
  },
  {
    pill: "2/4 · Event Loop (Node)",
    state: "1 Thread + Non-Blocking I/O",
    tone: "ok" as const,
    x: 348,
    y: 52,
    fill: "#e2f2d7",
    stroke: "#244019",
    anchor: { x: 504, y: 52 },
    title: "2/4 · Event Loop (Node)",
    stack: "Node.js · NGINX · Redis",
    bullets: [
      "1 main loop + OS epoll / kqueue kernel notifications",
      "Handles 100k+ idle sockets in tiny RAM (few KB each)",
      "Watch out: 1 heavy CPU loop blocks every other client!",
    ],
    note: "An Asynchronous Event Loop (Node.js, NGINX, Redis) runs one main thread and delegates socket waits to the OS (Operating System) kernel via epoll/kqueue. It shines for I/O-heavy APIs (Application Programming Interfaces) and WebSockets, but heavy CPU (Central Processing Unit) work must move to worker threads.",
  },
  {
    pill: "3/4 · Goroutines (Go)",
    state: "M:N User-Space Scheduler",
    tone: "db" as const,
    x: 20,
    y: 164,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    anchor: { x: 176, y: 264 },
    title: "3/4 · Goroutines (Go)",
    stack: "Go Goroutines · Java Virtual Threads",
    bullets: [
      "M lightweight tasks multiplexed onto N CPU cores",
      "Starts at ~2 KB (Kilobytes) stack · Millions fit in RAM",
      "Write simple blocking-style code with async scale ✓",
    ],
    note: "M:N User-Space Schedulers (Go Goroutines, Java 21 Virtual Threads) give you the best of both worlds: write clean synchronous-looking code while the runtime parks blocked tasks in ~2 KB (Kilobytes) stacks and multiplexes millions of them onto a few OS (Operating System) threads.",
  },
  {
    pill: "4/4 · Lock-Free / Actor",
    state: "Share by Communicating",
    tone: "warn" as const,
    x: 348,
    y: 164,
    fill: "#fff3d6",
    stroke: "#b7852b",
    anchor: { x: 504, y: 264 },
    title: "4/4 · Lock-Free / Actor",
    stack: "Erlang/Elixir · Akka · Rust Channels",
    bullets: [
      "Zero shared mutable state — isolated mailboxes only",
      "Pass immutable messages or use lock-free ring buffers",
      "Eliminates Mutex deadlocks & cache-line bouncing ✓",
    ],
    note: "The Actor Model (Erlang/Elixir, Akka) and Message-Passing Channels eliminate shared mutable memory completely. Each actor owns private state and processes one mailbox message at a time — no Mutex deadlocks, easy horizontal scaling, and ultra-predictable latency.",
  },
] as const;

export function ConcModelsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), MODEL_CARDS.length - 1);
  const step = MODEL_CARDS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare the 4 modern concurrency runtime models — OS (Operating System) Thread Pools, Asynchronous Event Loops, M:N Goroutines, and Lock-Free Actors — and know their memory and CPU (Central Processing Unit) trade-offs.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Concurrency Models Compared</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "db" : "warn"}>
              {step.state}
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
            <svg className={s.svg} viewBox="0 0 680 274" role="img" aria-label="2 by 2 spotlight grid comparing OS Thread Pool, Event Loop, Goroutines, and Lock-Free Actor models">
              {/* Outer-rim anchor: top row on top rim, bottom row on bottom rim */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* 1-line top strip */}
              <rect x="20" y="10" width="640" height="30" rx="11" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />
              <text x="340" y="29" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                Runtime Spectrum: Kernel 1:1 Threads → Single-Thread I/O Loop → M:N Virtual Tasks → Message-Passing Actors
              </text>

              {/* 2x2 Next-synced spotlight grid */}
              {MODEL_CARDS.map((card, ci) => {
                const active = idx === ci;
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(ci)}
                  >
                    <rect
                      x={card.x}
                      y={card.y}
                      width="312"
                      height="100"
                      rx="14"
                      fill={card.fill}
                      stroke={card.stroke}
                      strokeWidth={active ? "2.6" : "1.6"}
                    />
                    <text x={card.x + 14} y={card.y + 24} fontSize="11.6" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <rect x={card.x + 158} y={card.y + 9} width="142" height="20" rx="9" fill="#fff" stroke={card.stroke} strokeWidth="1.1" />
                    <text x={card.x + 229} y={card.y + 22} textAnchor="middle" fontSize="8.3" fontWeight="800" fill={card.stroke}>
                      {card.stack}
                    </text>
                    {card.bullets.map((b, bi) => (
                      <text key={b} x={card.x + 14} y={card.y + 46 + bi * 18} fontSize="9.1" fontWeight="700" fill="#2a2622">
                        • {b}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Concurrency model steps">
                {MODEL_CARDS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />1:1 OS Threads</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Non-Blocking Loop</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />M:N Virtual Tasks</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />No Shared State</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {MODEL_CARDS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT CONCURRENCY TOOL (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "io-api",
    title: "1 · I/O-Heavy Web API",
    signal: "95% time waiting on Database & HTTP calls · thousands of concurrent users",
    winner: "async" as const,
    winnerTone: "server" as const,
    winnerLabel: "Async / Goroutines",
    winnerTools: "Event Loop · Go Goroutines · Virtual Threads",
    why: "Requests spend ~95% of their time waiting on network I/O (Input/Output). Non-blocking Event Loops or M:N Goroutines park waiting requests in ~2 KB (Kilobytes) instead of tying up heavy 2 MB (Megabytes) OS (Operating System) threads.",
    switchLater: "Offload any sudden CPU-heavy endpoint (PDF export, bcrypt hashing, image resize) onto a dedicated bounded OS worker pool so it never stalls I/O.",
    asyncNote: "Parks waiting sockets in KB — high throughput ✓",
    poolNote: "Wastes MB stacks sitting idle waiting on DB",
    atomicNote: "Only guards counters, not network sockets",
  },
  {
    id: "video-cpu",
    title: "2 · Video Encoding (CPU)",
    signal: "Heavy 4K frame transcoding — burns 100% CPU math on every frame",
    winner: "pool" as const,
    winnerTone: "client" as const,
    winnerLabel: "OS Thread Pool",
    winnerTools: "Fixed Pool (= CPU Cores) · SIMD",
    why: "Video encoding is pure CPU-bound math. An OS (Operating System) Thread Pool sized to your physical CPU (Central Processing Unit) core count (for example, 16 threads on 16 cores) achieves true multi-core Parallelism with zero wasted context switching.",
    switchLater: "If jobs exceed one machine's cores, split video into 5-second chunks across a distributed worker queue (Kafka/SQS) so multiple servers encode in parallel.",
    asyncNote: "Freezes the single Event Loop immediately!",
    poolNote: "Saturates all CPU cores with zero thrashing ✓",
    atomicNote: "Needs worker threads first to run in parallel",
  },
  {
    id: "chat-100k",
    title: "3 · 100k Chat Sockets",
    signal: "100,000 idle WebSocket connections per server waiting for chat messages",
    winner: "async" as const,
    winnerTone: "server" as const,
    winnerLabel: "Event Loop / Actors",
    winnerTools: "epoll / kqueue · Elixir Actors · Go",
    why: "100,000 OS (Operating System) threads would consume ~100–200 GB (Gigabytes) of stack RAM (Random Access Memory) and crush the scheduler. An Event Loop or lightweight Actor/Goroutine runtime holds 100k idle sockets in under 1 GB!",
    switchLater: "Add a Redis Pub/Sub or Kafka fan-out bus once a single node hits ~200k–500k open file descriptors or network card bandwidth limits.",
    asyncNote: "100k sockets in <1 GB RAM via epoll/kqueue ✓",
    poolNote: "100k OS threads OOMs the server instantly!",
    atomicNote: "Does not multiplex network file descriptors",
  },
  {
    id: "shared-counter",
    title: "4 · Shared Counter",
    signal: "Hot global rate-limiter or metrics counter incremented 1M times/sec",
    winner: "atomic" as const,
    winnerTone: "db" as const,
    winnerLabel: "Atomic CAS / Striped",
    winnerTools: "AtomicU64 · LongAdder · Cache-Padded",
    why: "A single integer increment does not need a heavy OS (Operating System) Mutex sleep queue. Hardware Atomic CAS (Compare-And-Swap) updates the counter in ~10 ns (nanoseconds) with zero deadlocks and zero lost updates.",
    switchLater: "At extreme multi-core contention (>10M ops/sec), switch to per-core striped counters (like Java LongAdder) padded to 64-byte cache lines to prevent False Sharing!",
    asyncNote: "Still needs atomic ops across multiple cores",
    poolNote: "Heavy Mutex lock serializes all CPU cores",
    atomicNote: "Lock-free ~10 ns hardware CAS + padded stripes ✓",
  },
] as const;

export function ConcChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "async",
      label: "Event Loop / Goroutines",
      badge: "I/O",
      badgeBg: "#e2f2d7",
      badgeFg: "#244019",
      y: 18,
      note: c.asyncNote,
      path: "M 164 91 L 246 91 L 246 42 L 314 42",
      isWin: c.winner === "async",
    },
    {
      key: "pool",
      label: "Fixed OS Thread Pool",
      badge: "CPU",
      badgeBg: "#dfebf9",
      badgeFg: "#1e3568",
      y: 74,
      note: c.poolNote,
      path: "M 164 91 L 314 91",
      isWin: c.winner === "pool",
    },
    {
      key: "atomic",
      label: "Atomic CAS / Striped",
      badge: "CAS",
      badgeBg: "#f2eaf9",
      badgeFg: "#4f3285",
      y: 130,
      note: c.atomicNote,
      path: "M 164 91 L 246 91 L 246 154 L 314 154",
      isWin: c.winner === "atomic",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 classic backend workloads to the winning concurrency model in 5 seconds — and know exactly when to switch as traffic grows.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing concurrency models for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="104" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          {/* Right comparison lanes — clean gap before PICK ✓ pill at x=604 */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="314"
                y={lane.y}
                width="350"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              {/* Crisp inline pastel icon badge */}
              <rect
                x="324"
                y={lane.y + 8}
                width="34"
                height="32"
                rx="9"
                fill={lane.badgeBg}
                stroke={lane.badgeFg}
                strokeWidth="1.4"
              />
              <text x="341" y={lane.y + 28} textAnchor="middle" fontSize="9.4" fontWeight="900" fill={lane.badgeFg}>
                {lane.badge}
              </text>

              <text x="368" y={lane.y + 21} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="368" y={lane.y + 37} fontSize="9" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="604" y={lane.y + 13} width="52" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="630" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
    say: "Point at the Concurrency Engine Hub: Start by matching the workload (CPU-bound vs I/O-bound) to the right model, guard any shared Heap with the lightest primitive (Atomic CAS, RWLock, Mutex, or Semaphore), and prevent deadlocks via Global Lock Ordering.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Mutex vs Sem",
    say: "Point at Branch 1 (Primitives & Locks): A Mutex enforces strict 1-slot ownership — only the thread that locked it may unlock it to guard a Critical Section. A Semaphore holds K permits for signaling or capping a pool (like 20 DB connections) and any thread can call release().",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Deadlock Fix",
    say: "Point at Branch 2 (Bugs & Deadlock Fixes): Deadlock requires all 4 Coffman conditions — Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. In production I break Circular Wait by enforcing Global Lock Ordering (always lock lower ID first) plus try_lock timeouts.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Threads vs Async",
    say: "Point at Branch 3 (Models & CPU Cache): Use an OS (Operating System) Thread Pool sized to CPU cores for CPU-bound work like video encoding. Use an Event Loop or M:N Goroutines for I/O-bound APIs and 100k WebSockets so idle connections use KB instead of MB.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · False Sharing",
    say: "Point at Branch 3 wire (CPU Cache Lines): Even when two threads update two DIFFERENT variables without locks, if both variables sit on the same 64-byte L1 CPU (Central Processing Unit) cache line, cores constantly invalidate each other's cache! Fix it by padding hot counters to separate 64-byte cache lines.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What is the real difference between a Mutex and a Semaphore?",
    a: "Mutex = 1-slot ownership (only the locker unlocks it). Semaphore = K permits for pool caps or producer-consumer signaling (any thread can release).",
  },
  {
    tab: 2,
    q: "Q2 · How do you prevent Deadlocks in production?",
    a: "Break Circular Wait (one of the 4 Coffman conditions) with Global Lock Ordering (sort lock IDs), keep critical sections tiny, and add try_lock timeouts.",
  },
  {
    tab: 3,
    q: "Q3 · When do you pick OS Threads vs Async Event Loop vs Goroutines?",
    a: "OS Thread Pool (= CPU cores) for heavy CPU math; Async Event Loop for massive idle I/O; M:N Goroutines / Virtual Threads for easy high-concurrency services.",
  },
  {
    tab: 4,
    q: "Q4 · What is False Sharing and how do you fix it?",
    a: "Two cores writing unrelated fields on the same 64-byte L1 CPU cache line cause cache-coherency ping-pong. Fix by padding hot fields to separate 64-byte lines.",
  },
] as const;

const PITCH_30S =
  "When designing concurrent backend systems, I first separate I/O-bound workloads from CPU-bound workloads. For CPU-heavy compute like video encoding, I use a fixed OS (Operating System) Thread Pool sized to the physical CPU (Central Processing Unit) core count for true parallelism without context-switch thrashing. For I/O-heavy APIs (Application Programming Interfaces) or 100k WebSockets, I use a non-blocking Event Loop or M:N Goroutines so waiting sockets take kilobytes instead of megabytes. When threads must share mutable Heap state, I pick the lightest safe primitive: Atomic CAS (Compare-And-Swap) for hot counters, Read-Write Locks for read-heavy caches, Mutexes for strict 1-owner Critical Sections, and Counting Semaphores to cap connection pools. To prevent deadlocks, I break Circular Wait from the 4 Coffman conditions using Global Lock Ordering plus try_lock timeouts, and at ultra-high throughput I pad hot per-core counters to 64-byte cache lines to avoid False Sharing.";

const MEMORY_PILLS = [
  "Process = Isolated RAM · Thread = Shared Heap",
  "Mutex = 1 Owner · Semaphore = K Permits",
  "Break 1 Coffman Rule → Zero Deadlocks",
  "Global Lock Order = Sort Lock IDs",
  "CPU-Bound = Core-Sized Pool · I/O = Async/Go",
  "False Sharing = Pad Hot Counters to 64 Bytes",
];

export function ConcInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
      navigator.clipboard.writeText(PITCH_30S).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }).catch(() => {});
    }
  };

  const showPrimitives = idx === 0 || idx === 1;
  const showBugs = idx === 0 || idx === 2;
  const showModels = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Concurrency Engine to Primitives &amp; Locks, Bugs &amp; Deadlock Fixes, and Runtime Models &amp; CPU (Central Processing Unit) Cache Lines.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Concurrency Engine to Primitives and Locks, Bugs and Deadlock Fixes, and Runtime Models with CPU Cache False Sharing">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Concurrency Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/concurrency/thread-lanes.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Concurrency</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">OS &amp; Runtime Hub</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showPrimitives ? "#1e3568" : "#d6cfc4"} strokeWidth={showPrimitives ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showBugs ? "#a8402f" : "#d6cfc4"} strokeWidth={showBugs ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#4f3285" : showModels ? "#244019" : "#d6cfc4"}
            strokeWidth={showModels ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showPrimitives && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showBugs && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showModels && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 False Sharing pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="150" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="271" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#4f3285">
                64-Byte Cache Pad ✓
              </text>
            </g>
          )}

          {/* Branch 1: Primitives & Locks */}
          <g opacity={showPrimitives ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/concurrency/mutex-gate.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Primitives &amp; Locks</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Mutex (1) · Sem (K) · RWLock · CAS</text>
          </g>

          {/* Branch 2: Bugs & Deadlock Fixes */}
          <g opacity={showBugs ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 2 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <rect x="366" y="114" width="44" height="40" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
            <text x="388" y="139" textAnchor="middle" fontSize="12" fontWeight="900" fill="#a8402f">FIX</text>
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#7c271b">2 · Bugs &amp; Deadlock Fixes</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">4 Coffman Rules · Lock Ordering</text>
          </g>

          {/* Branch 3: Models & CPU Cache */}
          <g opacity={showModels ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <rect x="366" y="194" width="44" height="40" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.5" />
            <text x="388" y="219" textAnchor="middle" fontSize="11" fontWeight="900" fill="#244019">CPU</text>
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Models &amp; CPU Cache</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Pools vs Async vs Go · 64B Pad</text>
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
          <small>Step 1 · Classify Workload</small>
          <span>Separate CPU-bound math (fixed OS pool) from I/O-bound waits (async / M:N).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick Lightest Gate</small>
          <span>Prefer immutable data or Atomic CAS; use Mutex/RWLock/Semaphore only where shared.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Prove Safety</small>
          <span>Enforce Global Lock Ordering for deadlocks and 64-byte padding for False Sharing.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I size OS (Operating System) thread pools to CPU cores for compute, use Event Loops or M:N Goroutines for I/O-heavy sockets, guard shared state with Atomic CAS or Mutexes, and break Circular Wait via Global Lock Ordering.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will spawn 50,000 OS threads for our chat server and wrap every function in one global Mutex so nothing can ever race.&rdquo;
        </div>
      </div>
    </div>
  );
}
