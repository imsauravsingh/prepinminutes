import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Threads & Concurrency — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Core Models   · Process vs Thread, Concurrency vs Parallelism, and Async Event Loop
 *   2 Sync Tools    · What, Why & Where, Mutex Lock, Semaphore (K), Read-Write Lock, Atomic CAS, and Condition Variable
 *   3 Classic Bugs  · Race Condition, Lost Update, Deadlock Cycle, 4 Coffman Rules, Livelock/Starvation, and Lock Ordering
 *   4 Real Runtimes · OS Thread Pool, Event Loop (Node), Goroutines (Go), and Lock-Free / Actor Model
 *   5 Choose        · I/O-Heavy Web API, Video Encoding (CPU), 100k Chat Sockets, and Shared Counter
 *   6 Interview     · Interactive whiteboard Q&As (Full flow, Mutex vs Sem, Deadlock Fix, Threads vs Async, False Sharing)
 *
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

export const concurrencyLesson: Lesson = {
  slug: "os-concurrency-primitives",
  title: "Threads & Concurrency",
  subtitle:
    "Master OS (Operating System) processes, threads, locks, atomic CAS (Compare-And-Swap), classic concurrency bugs, and modern runtimes to build fast, race-free backend systems.",
  level: "Advanced",
  minutes: 18,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Distinguish OS (Operating System) processes, lightweight threads, concurrency vs parallelism, and non-blocking event loops",
    "Pick the right synchronization tool: Mutex, Semaphore (K), Read-Write Lock, Atomic CAS (Compare-And-Swap), or Condition Variable",
    "Diagnose and prevent race conditions, lost updates, deadlocks (4 Coffman rules), livelock, and thread starvation",
    "Compare real runtimes: OS thread pools, Node.js event loop, Go goroutines (M:N scheduler), and Actor / lock-free models",
    "Choose the ideal concurrency model for I/O-heavy APIs, CPU-bound video encoding, 100k chat sockets, and hot shared counters",
  ],
  steps: [
    base({
      short: "Core Models",
      tag: "PROBLEM",
      title: "Three foundational concurrency models every backend engineer must know",
      scene: {
        kind: "conc-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core concurrency models",
        moments: [
          {
            label: "1 · Process vs Thread",
            html: true,
            text:
              rpPill("Isolated memory vs Shared memory", "info") +
              rpFlow("Process (own RAM)", "Threads (shared heap + own stack)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>separate restaurant buildings</b> (Processes) versus <b>chefs working inside the same kitchen</b> (Threads): separate buildings never bump elbows, while chefs in one kitchen share the fridge instantly — but must coordinate so two chefs do not grab the same pan at once!",
              ) +
              rpCard(
                "what",
                "What separates a Process from a Thread",
                "An <b>OS (Operating System) Process</b> gets its own isolated <b>RAM (Random Access Memory)</b> address space, file descriptors, and security boundary — if one process crashes, others survive. A <b>Thread</b> lives inside a process: threads share the same heap memory and open sockets, while each thread keeps its own small stack (typically <b>1–2 MB (megabytes)</b>) and <b>CPU (Central Processing Unit)</b> registers.",
              ) +
              rpCard(
                "why",
                "Why threads are faster — and riskier",
                "Switching between processes requires heavy memory-map swaps and <b>IPC (Inter-Process Communication)</b>; switching threads is lighter and sharing objects takes nanoseconds — but shared memory creates race conditions if you forget synchronization.",
              ),
          },
          {
            label: "2 · Concurrency vs Parallel",
            html: true,
            text:
              rpPill("Structure vs Simultaneous execution", "ok") +
              rpFlow("Concurrency (1 core juggling)", "Parallelism (N cores at exact same instant)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>One barista taking 3 orders</b> by steaming milk while espresso drips (Concurrency) versus <b>4 baristas at 4 espresso machines</b> making 4 lattes at the exact same second (Parallelism)!",
              ) +
              rpCard(
                "what",
                "Why these two words are NOT synonyms",
                "<b>Concurrency</b> is about <i>dealing with</i> many tasks at once by interleaving progress — even on a single <b>CPU (Central Processing Unit)</b> core, the OS (Operating System) switches tasks every few <b>ms (milliseconds)</b> so nothing feels frozen. <b>Parallelism</b> is about <i>doing</i> many tasks at the exact same physical instant across multiple CPU cores (e.g., 8 cores crunching 8 video chunks simultaneously).",
              ) +
              rpCard(
                "good",
                "How they work together",
                "A concurrent program is structured into independent tasks; run it on 1 core and it interleaves cleanly, run it on 16 cores and it automatically executes in parallel.",
              ),
          },
          {
            label: "3 · Async Event Loop",
            html: true,
            text:
              rpPill("1 thread · Non-blocking I/O", "warn") +
              rpFlow("Start DB / Network I/O", "Park callback → Serve next user now", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant pager buzzer</b>: instead of standing frozen at the kitchen window waiting 15 minutes for one burger, the waiter hands out a buzzer and serves 50 other tables until the buzzer rings!",
              ) +
              rpCard(
                "what",
                "How an Async Event Loop handles high traffic",
                "Most web requests spend 95% of their time waiting on <b>I/O (Input/Output)</b> — a <b>DB (Database)</b> query (<b>50 ms (milliseconds)</b>) or an external <b>API (Application Programming Interface)</b> call. Instead of parking a <b>1–2 MB (megabytes)</b> OS thread per waiting user, an <b>Event Loop</b> uses OS kernel notifications (like <code>epoll</code> on Linux or <code>kqueue</code> on macOS) so <b>1 single thread</b> can multiplex tens of thousands of open connections with tiny <b>KB (kilobytes)</b> overhead.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Never run heavy <b>CPU (Central Processing Unit)</b> math (like image compression or large <b>JSON (JavaScript Object Notation)</b> parsing) directly on the event loop — one 200 ms calculation freezes every other user sharing that single thread!",
              ),
          },
        ],
      },
      text: ["Click each pillar to compare Processes vs Threads, Concurrency vs Parallelism, and why Async Event Loops shine for I/O."],
      learned: 1,
    }),

    base({
      short: "Sync Tools",
      tag: "TECHNIQUE",
      title: "Synchronization primitives: how threads share data without corrupting it",
      scene: {
        kind: "conc-primitives",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Synchronization toolkit",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Traffic lights for shared memory", "info") +
              rpFlow("Multiple threads + Shared state", "Sync primitive → Safe ordered access", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Traffic lights and turnstiles</b> at a busy intersection: without rules, two cars enter the same lane at the same millisecond and crash; with simple signals, thousands of cars flow smoothly without collisions!",
              ) +
              rpCard(
                "what",
                "What synchronization primitives actually do",
                "A <b>synchronization primitive</b> is a low-level <b>OS (Operating System)</b> or <b>CPU (Central Processing Unit)</b> hardware mechanism that coordinates threads accessing a <b>critical section</b> (code that reads or mutates shared <b>RAM (Random Access Memory)</b>). They enforce two guarantees: <b>mutual exclusion</b> (preventing simultaneous conflicting edits) and <b>memory visibility</b> (flushing CPU caches so Thread B sees what Thread A just wrote).",
              ) +
              rpCard(
                "why",
                "Why plain variables are not enough",
                "Even a simple <code>if (!busy) { busy = true; }</code> breaks under concurrency because two threads can both read <code>busy === false</code> before either writes <code>true</code>.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Match tool to contention", "ok") +
              rpFlow("1 writer? Mutex · K slots? Semaphore", "Hot counter? Atomic CAS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking the right <b>door lock for the right room</b>: a single-person bathroom needs a 1-key latch (Mutex), a parking garage needs a 50-car counter (Semaphore), and a library bulletin board lets 100 people read at once until someone pins a new flyer (Read-Write Lock)!",
              ) +
              rpCard(
                "what",
                "Where each primitive belongs in real backends",
                "Synchronization lives inside every production server: <b>DB (Database)</b> connection pools (<b>Semaphore</b> limiting active connections to <code>K = 20</code>), in-memory caches (<b>Read-Write Lock</b> for 99% reads), task queues (<b>Condition Variable</b> waking idle workers), and request counters (<b>Atomic CAS (Compare-And-Swap)</b> with zero blocking).",
              ) +
              rpCard(
                "good",
                "Golden rule",
                "Hold locks for the <b>shortest possible time</b> — never make a slow network or <b>DB (Database)</b> <b>I/O (Input/Output)</b> call while holding a lock, or every other thread piles up behind you.",
              ),
          },
          {
            label: "3 · Mutex Lock",
            html: true,
            text:
              rpPill("Mutual Exclusion · 1 owner at a time", "info") +
              rpFlow("Thread A locks Mutex", "Thread B sleeps until A unlocks", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single-person restroom with one physical key</b>: whoever grabs the key locks the door, finishes their work, and <i>must be the exact same person</i> who hands the key back so the next person in line can enter!",
              ) +
              rpCard(
                "what",
                "How a Mutex (Mutual Exclusion Lock) works",
                "A <b>Mutex</b> allows at most <b>1 thread</b> inside a critical section at any moment. Crucially, a Mutex has <b>strict ownership</b>: only the thread that called <code>lock()</code> may call <code>unlock()</code>. Waiting threads are put to sleep by the <b>OS (Operating System)</b> scheduler (consuming zero <b>CPU (Central Processing Unit)</b>) and woken once the lock is released.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Always unlock in a <code>finally</code> / <code>defer</code> / scoped lock guard — if a thread throws an exception before unlocking, every waiting thread hangs forever!",
              ),
          },
          {
            label: "4 · Semaphore (K)",
            html: true,
            text:
              rpPill("Permit counter · Up to K threads", "ok") +
              rpFlow("acquire() → permits - 1", "permits == 0 → Wait until release()", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>parking garage with K = 50 spots and an electronic counter</b>: each car entering subtracts 1; when the sign hits 0, the gate stays down until <i>any</i> car exits and adds 1 permit back!",
              ) +
              rpCard(
                "what",
                "How a Counting Semaphore works",
                "A <b>Semaphore (K)</b> holds an integer counter of <b>K permits</b>. Calling <code>acquire()</code> (or <code>wait()</code>) decrements the counter if positive, or blocks the thread if <code>0</code>. Calling <code>release()</code> (or <code>signal()</code>) increments it and wakes a waiter. Unlike a Mutex, a Semaphore has <b>no thread ownership</b> — Thread A can acquire a permit and Thread B can release it.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Bounding concurrency: capping <b>DB (Database)</b> connections to <code>K = 20</code>, rate-limiting outbound <b>API (Application Programming Interface)</b> calls, or coordinating producer-consumer buffers.",
              ),
          },
          {
            label: "5 · Read-Write Lock",
            html: true,
            text:
              rpPill("Many readers OR 1 exclusive writer", "ok") +
              rpFlow("99% Reads → Run in parallel", "1% Write → Exclusive pause", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>museum painting</b>: 50 visitors can stare at the canvas at the exact same time (shared read lock), but when the curator needs to touch up the paint, the room clears out for 1 exclusive writer!",
              ) +
              rpCard(
                "what",
                "How a Read-Write Lock (RWLock) boosts read throughput",
                "A plain Mutex forces readers to wait behind other readers even though reading never mutates memory. A <b>Read-Write Lock</b> lets unlimited threads hold the <b>shared read lock</b> simultaneously. When a thread requests the <b>exclusive write lock</b>, it waits for active readers to finish, blocks new readers, updates the data safely, and reopens the gates.",
              ) +
              rpCard(
                "bad",
                "Watch out: Writer Starvation",
                "If a constant stream of readers keeps arriving, a waiting writer can be delayed forever unless the lock uses a <b>writer-preferring</b> or fair queue policy.",
              ),
          },
          {
            label: "6 · Atomic CAS",
            html: true,
            text:
              rpPill("Lock-free CPU instruction · Nanoseconds", "ok") +
              rpFlow("CAS(addr, expected=5, new=6)", "Match → Swap atomically · Mismatch → Retry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a new high score on a whiteboard <b>only if the old score is still 100</b> — if someone bumped it to 101 while you uncapped your marker, you see the mismatch, read 101, and try writing 102 instead of locking the whole room!",
              ) +
              rpCard(
                "what",
                "How Atomic CAS (Compare-And-Swap) works without locks",
                "<b>Atomic CAS (Compare-And-Swap)</b> is a single indivisible <b>CPU (Central Processing Unit)</b> hardware instruction: <i>“if memory at address X still equals Expected, overwrite it with New and return true; otherwise do nothing and return false.”</i> Because no thread ever sleeps or holds a lock, counters, sequence IDs, and lock-free stacks scale to millions of updates per second with zero deadlock risk.",
              ) +
              rpCard(
                "why",
                "When CAS struggles",
                "Under extreme contention (e.g., 64 cores hammering the exact same address), failed retries burn CPU cycles — shard the counter per core or use a lock for complex multi-field invariants.",
              ),
          },
          {
            label: "7 · Condition Var",
            html: true,
            text:
              rpPill("Sleep until state changes · Zero busy-wait", "info") +
              rpFlow("while (queue.empty) wait(mutex)", "Producer pushes → signal() wakes 1 worker", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>delivery doorbell</b> instead of checking your front porch every second: you lock your door, nap on the couch (zero energy), and only wake up the instant the courier rings the bell!",
              ) +
              rpCard(
                "what",
                "How a Condition Variable avoids CPU spin-loops",
                "A <b>Condition Variable</b> always pairs with a <b>Mutex</b> so a thread can wait efficiently for a custom condition (like <i>“job queue is non-empty”</i>). Calling <code>wait(mutex)</code> <b>atomically unlocks the Mutex and puts the thread to sleep</b>; when another thread mutates the queue and calls <code>signal()</code> or <code>broadcast()</code>, the waiter wakes up and automatically re-acquires the Mutex.",
              ) +
              rpCard(
                "bad",
                "Always use a while loop, never an if!",
                "Because of <b>spurious wakeups</b> (the OS waking a thread early) or another consumer grabbing the item first, always re-check the predicate with <code>while (queue.isEmpty()) cv.wait(lock)</code>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Choosing the Right Synchronization Primitive",
        subtitle: "From simple atomic counters to exclusive locks and condition signaling.",
        chain: ["Identify shared state", "Single value? CAS", "Read-heavy? RWLock", "Exclusive? Mutex", "Bounded? Semaphore / CV"],
        items: [
          {
            badge: "Step 1",
            label: "Spot shared mutable state",
            detail: "Immutable data needs zero locks; only shared memory written by at least one thread requires coordination.",
            tone: "info",
          },
          {
            badge: "Lock-Free",
            label: "Atomic CAS (Compare-And-Swap)",
            detail: "Use single CPU instructions for counters, flags, and metrics with nanosecond latency and zero deadlocks.",
            tone: "ok",
          },
          {
            badge: "Locks",
            label: "Mutex or Read-Write Lock",
            detail: "Protect multi-field invariants with a Mutex, or upgrade to a Read-Write Lock when reads outnumber writes 90:10+.",
            tone: "warn",
          },
          {
            badge: "Coordination",
            label: "Semaphore (K) & Condition Variable",
            detail: "Cap concurrency to K permits with a Semaphore, and wake sleeping worker threads cleanly with a Condition Variable.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to master Mutex, Semaphore (K), Read-Write Lock, Atomic CAS, and Condition Variables."],
      learned: 2,
    }),

    base({
      short: "Classic Bugs",
      tag: "TECHNIQUE",
      title: "Classic concurrency bugs: how race conditions and deadlocks break production",
      scene: {
        kind: "conc-bugs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Concurrency failure modes",
        moments: [
          {
            label: "1 · Race Condition",
            html: true,
            text:
              rpPill("Timing-dependent bug · Hard to reproduce", "bad") +
              rpFlow("Check-then-Act without lock", "Thread A & B interleave → Corrupted state", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two roommates checking the fridge at the same minute, both seeing <b>“0 milk cartons”</b>, and both driving to the store — you end up with double the milk because the <i>check</i> and the <i>action</i> were not one atomic step!",
              ) +
              rpCard(
                "what",
                "What a Race Condition is",
                "A <b>Race Condition</b> occurs when a program's correctness depends on the unpredictable scheduling order of two or more threads. It passes 999 times on your laptop, then silently corrupts data under real production load when the <b>OS (Operating System)</b> pauses Thread A right between <code>if (stock &gt; 0)</code> and <code>stock = stock - 1</code>.",
              ) +
              rpCard(
                "good",
                "How to eliminate it",
                "Wrap the entire <b>check-and-act</b> sequence inside a <b>Mutex</b>, a <b>DB (Database)</b> conditional update (<code>WHERE stock &gt; 0</code>), or an <b>Atomic CAS (Compare-And-Swap)</b> loop.",
              ),
          },
          {
            label: "2 · Lost Update",
            html: true,
            text:
              rpPill("Read → Modify → Write collision", "bad") +
              rpFlow("T1 reads 100 · T2 reads 100", "Both write 101 → 1 update vanished!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two editors downloading the same <b>Google Doc offline</b>, each fixing a different paragraph, and saving over the server — whoever hits Save second completely erases the first editor's work!",
              ) +
              rpCard(
                "what",
                "Why count++ is NOT atomic",
                "A single line like <code>balance += 10</code> compiles into <b>3 separate CPU (Central Processing Unit) steps</b>: (1) Load <code>100</code> from <b>RAM (Random Access Memory)</b> into a register, (2) Add <code>10</code> to get <code>110</code>, (3) Store <code>110</code> back. If Thread 1 and Thread 2 both load <code>100</code> before either stores, both write <code>110</code> instead of <code>120</code> — one deposit is silently lost!",
              ) +
              rpCard(
                "good",
                "Clean fix",
                "Use an <b>Atomic CAS (Compare-And-Swap)</b> / <code>atomic.Add</code> for in-memory counters, or optimistic version numbers (<code>SET val=110, ver=2 WHERE ver=1</code>) in a <b>DB (Database)</b>.",
              ),
          },
          {
            label: "3 · Deadlock Cycle",
            html: true,
            text:
              rpPill("Circular wait · Permanent freeze", "bad") +
              rpFlow("T1 holds A, wants B", "T2 holds B, wants A → Frozen forever", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>polite cars meeting nose-to-nose on a 1-lane bridge</b> where neither driver can back up — both sit honking forever waiting for the other car to move first!",
              ) +
              rpCard(
                "what",
                "How a Deadlock freezes your service",
                "A <b>Deadlock</b> happens when a cycle of threads each holds a lock that the next thread in the cycle needs. Example: Thread 1 transfers money from Account A to B (locks A, waits for B) while Thread 2 transfers from B to A (locks B, waits for A). Both threads sleep at 0% <b>CPU (Central Processing Unit)</b> forever until the server times out or restarts.",
              ) +
              rpCard(
                "why",
                "Why deadlocks cascade",
                "Once a few worker threads deadlock, incoming <b>API (Application Programming Interface)</b> requests pile up waiting on the same locks until the entire thread pool is 100% stuck.",
              ),
          },
          {
            label: "4 · 4 Coffman Rules",
            html: true,
            text:
              rpPill("All 4 must hold · Break ANY 1 to prevent", "warn") +
              rpFlow("Mutual Excl + Hold&Wait + No Preempt + Cycle", "Break 1 rule → Deadlock impossible", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>fire triangle that needs heat, fuel, and oxygen</b>: remove just ONE ingredient and the fire mathematically cannot start!",
              ) +
              rpCard(
                "what",
                "The 4 Coffman Conditions required for Deadlock",
                "A deadlock can <i>only</i> occur when all 4 hold simultaneously:<br/>• <b>1. Mutual Exclusion:</b> at least one resource cannot be shared (e.g., a Mutex).<br/>• <b>2. Hold and Wait:</b> a thread holds Lock A while waiting to acquire Lock B.<br/>• <b>3. No Preemption:</b> the OS cannot forcibly yank Lock A away from its owner.<br/>• <b>4. Circular Wait:</b> a closed cycle exists where T1 waits on T2 and T2 waits on T1.",
              ) +
              rpCard(
                "good",
                "Interview gold",
                "In practice, breaking <b>Rule 4 (Circular Wait)</b> via global lock ordering or adding a <code>tryLock</code> timeout is the cleanest production defense.",
              ),
          },
          {
            label: "5 · Livelock/Starve",
            html: true,
            text:
              rpPill("Active spin or endless queue skip", "warn") +
              rpFlow("Livelock: 100% CPU, 0 progress", "Starvation: Low-priority thread never runs", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Livelock:</b> two people sidestepping left and right in a hallway in perfect sync so neither gets past! <b>Starvation:</b> a polite customer at a busy deli who keeps letting VIPs cut ahead and never gets a sandwich!",
              ) +
              rpCard(
                "what",
                "How Livelock and Starvation differ from Deadlock",
                "In <b>Deadlock</b>, threads are asleep doing nothing. In <b>Livelock</b>, threads stay wide awake burning 100% <b>CPU (Central Processing Unit)</b> — e.g., both threads detect a lock conflict, back off, and retry at the exact same <b>ms (milliseconds)</b> over and over with zero forward progress. In <b>Starvation</b>, a thread is ready to run but unfair scheduling (like endless readers blocking a writer) denies it turns indefinitely.",
              ) +
              rpCard(
                "good",
                "How to fix both",
                "Break <b>Livelock</b> with <b>randomized exponential backoff (jitter)</b> so threads stop colliding in sync; fix <b>Starvation</b> with <b>fair FIFO (First-In, First-Out)</b> locks or priority aging.",
              ),
          },
          {
            label: "6 · Lock Ordering",
            html: true,
            text:
              rpPill("Break Circular Wait · Zero deadlocks", "ok") +
              rpFlow("Always lock min(id) → max(id)", "Both T1 & T2 lock A first, then B", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Making every shopper <b>walk one-way down supermarket aisles 1 → 2 → 3</b>: if nobody ever walks backward from Aisle 3 to Aisle 1, two shopping carts can never lock bumpers head-on!",
              ) +
              rpCard(
                "what",
                "How Global Lock Ordering prevents deadlocks mathematically",
                "Assign every lockable resource a consistent total order (such as ascending <code>account_id</code>). Whether transferring A→B or B→A, every thread <b>always acquires the lower ID first</b> (<code>lock(min(A, B))</code> then <code>lock(max(A, B))</code>). Because arrows only point from lower IDs to higher IDs, a cycle is mathematically impossible.",
              ) +
              rpCard(
                "why",
                "Backup safety net",
                "When ordering is impossible across third-party libraries, pair locks with bounded <b><code>tryLock(timeout)</code></b> (e.g., <b>50 ms (milliseconds)</b>) plus randomized retry so a stuck lock degrades gracefully instead of hanging forever.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Diagnosing & Preventing Concurrency Bugs",
        subtitle: "How unsynchronized interleaving escalates from lost updates to deadlocks — and how to prevent each.",
        chain: ["Shared mutation", "Race / Lost Update", "Add Locks", "Deadlock / Livelock", "Order & Jitter"],
        items: [
          {
            badge: "Bug 1",
            label: "Race Condition & Lost Update",
            detail: "Unprotected read-modify-write steps overlap across threads, silently overwriting increments or double-spending stock.",
            tone: "bad",
          },
          {
            badge: "Bug 2",
            label: "Deadlock (4 Coffman Rules)",
            detail: "Adding multiple locks without ordering creates circular wait cycles that freeze worker threads permanently.",
            tone: "bad",
          },
          {
            badge: "Bug 3",
            label: "Livelock & Starvation",
            detail: "Naive retries burn 100% CPU in lockstep (livelock), while unfair lock policies starve writers or low-priority threads.",
            tone: "warn",
          },
          {
            badge: "Fix",
            label: "Global Lock Ordering + Fair Queues",
            detail: "Lock resources by ascending ID to break circular wait, add random jitter to retries, and use FIFO fair locks.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to see how race conditions, lost updates, deadlocks, and livelocks happen — and how lock ordering stops them."],
      learned: 3,
    }),

    base({
      short: "Real Runtimes",
      tag: "TECHNIQUE",
      title: "Four real-world concurrency runtimes compared under production load",
      scene: {
        kind: "conc-models",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Production concurrency runtimes",
        moments: [
          {
            label: "1/4 · OS Thread Pool",
            html: true,
            text:
              rpPill("1:1 OS Threads · Java / C++ / Python", "info") +
              rpFlow("Fixed pool (e.g. 200 threads)", "1–2 MB stack each · True multi-core", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>call center with 200 full-time agents at 200 desks</b>: every agent has strong muscles for hard paperwork (CPU work), and hiring a fixed pool prevents office rent (RAM) from exploding — but if all 200 agents sit on hold waiting for a slow database, caller #201 waits in the queue!",
              ) +
              rpCard(
                "what",
                "How an OS (Operating System) Thread Pool works",
                "Classic servers (Tomcat/Java, C++ services) pre-spawn a bounded pool of <b>OS threads</b> (often 100–500). Each thread costs roughly <b>1–2 MB (megabytes)</b> of stack <b>RAM (Random Access Memory)</b> and maps 1:1 to a kernel thread. You get true multi-core <b>CPU (Central Processing Unit)</b> parallelism and simple synchronous code, though scaling past ~5,000 concurrent blocking threads wastes gigabytes of RAM and context-switch time.",
              ) +
              rpCard(
                "why",
                "Watch out for Python's GIL",
                "Standard CPython has a <b>GIL (Global Interpreter Lock)</b> that lets only 1 thread run Python bytecode at a time — use multiprocessing for CPU-bound Python work, or threads/async for I/O.",
              ),
          },
          {
            label: "2/4 · Event Loop (Node)",
            html: true,
            text:
              rpPill("1 Main Thread + OS epoll · Node.js / Nginx", "ok") +
              rpFlow("Non-blocking I/O callbacks", "100k sockets in ~200 MB RAM · Zero locks", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>master chess grandmaster playing 50 games simultaneously</b>: the grandmaster makes one quick 2-second move on Board 1, walks to Board 2 while Opponent 1 thinks, and never wastes a second staring at one board!",
              ) +
              rpCard(
                "what",
                "How Node.js / Nginx Event Loops scale I/O",
                "A single event-loop thread runs user code to completion between <code>await</code> points, delegating network sockets and <b>DB (Database)</b> <b>I/O (Input/Output)</b> to the <b>OS (Operating System)</b> kernel (<code>epoll</code>/<code>kqueue</code>) and tiny background worker pools for file I/O. Because only one thread touches your JavaScript variables at a time, you avoid classic Mutex deadlocks while holding tens of thousands of open sockets in tiny <b>KB (kilobytes)</b> per connection.",
              ) +
              rpCard(
                "bad",
                "Biggest weakness",
                "Any synchronous <b>CPU (Central Processing Unit)</b> bottleneck (heavy regex, encryption, or huge <b>JSON (JavaScript Object Notation)</b> parsing) stalls the single event loop for every connected user — offload heavy CPU tasks to Worker Threads or separate services.",
              ),
          },
          {
            label: "3/4 · Goroutines (Go)",
            html: true,
            text:
              rpPill("M:N Green Threads · 2 KB stack", "ok") +
              rpFlow("100k Goroutines → Mapped onto 8 OS threads", "Auto-park on I/O · Multi-core CPU", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>100,000 tiny sticky-note tasks managed by 8 super-fast chefs</b>: whenever a task waits for an oven timer (I/O), the chef parks that sticky note in microseconds and grabs the next ready note — giving you both huge scale and full multi-core power!",
              ) +
              rpCard(
                "what",
                "How Go's M:N Scheduler (and Java Virtual Threads) work",
                "A <b>Goroutine</b> starts with just a <b>2 KB (kilobytes)</b> stack in user space (500× smaller than a <b>1 MB (megabytes)</b> OS thread!). Go's runtime multiplexes <b>M</b> goroutines onto <b>N</b> real <b>OS (Operating System)</b> threads (typically matching your <b>CPU (Central Processing Unit)</b> core count). You write clean, sequential-looking code, yet whenever a goroutine blocks on network <b>I/O (Input/Output)</b>, the runtime parks it in nanoseconds and runs another goroutine on the same OS thread.",
              ) +
              rpCard(
                "good",
                "Best of both worlds",
                "Handles 100,000+ concurrent network connections <i>and</i> saturates all CPU cores — just remember goroutines still share heap memory, so protect shared maps with a Mutex or communicate via Channels.",
              ),
          },
          {
            label: "4/4 · Lock-Free / Actor",
            html: true,
            text:
              rpPill("Message passing · Zero shared locks", "warn") +
              rpFlow("Actor A sends message → Actor B mailbox", "1 message at a time · No Mutex needed", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Bank tellers who never share a cash drawer</b>: if Teller A needs Teller B to update an account, Teller A drops a sealed memo into Teller B's inbox tray, and Teller B processes memos one by one!",
              ) +
              rpCard(
                "what",
                "How the Actor Model & Lock-Free architectures work",
                "Instead of sharing memory and guarding it with locks (<i>“share memory by communicating”</i>), the <b>Actor Model</b> (Erlang/Elixir, Akka, Microsoft Orleans) gives each lightweight actor private state and a sequential mailbox. Actors only interact by sending immutable asynchronous messages — eliminating data races and Mutex deadlocks by design. For ultra-low-latency trading or telemetry pipelines, <b>lock-free ring buffers</b> (like LMAX Disruptor) combine single-writer ownership with <b>Atomic CAS (Compare-And-Swap)</b>.",
              ) +
              rpCard(
                "why",
                "Trade-off to know",
                "Message passing adds serialization/mailbox overhead and requires careful backpressure so a slow actor's inbox does not run out of <b>RAM (Random Access Memory)</b>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Comparing 4 Production Concurrency Runtimes",
        subtitle: "How memory per task, CPU scaling, and I/O efficiency shift across real backend runtimes.",
        chain: ["OS Thread Pool", "Event Loop (Node)", "Goroutines (M:N)", "Actor / Lock-Free"],
        items: [
          {
            badge: "1:1 Pool",
            label: "OS Thread Pool (1–2 MB/thread)",
            detail: "Great for CPU-bound work and simple synchronous code; struggles past a few thousand idle blocking connections.",
            tone: "info",
          },
          {
            badge: "Event Loop",
            label: "Single-Threaded Async (Node / Nginx)",
            detail: "Tiny KB-scale socket footprint with zero shared-memory locks, but any heavy CPU task blocks the whole loop.",
            tone: "ok",
          },
          {
            badge: "M:N Runtime",
            label: "Goroutines / Virtual Threads (2 KB stack)",
            detail: "Multiplexes hundreds of thousands of lightweight tasks across all CPU cores with automatic I/O parking.",
            tone: "ok",
          },
          {
            badge: "No Locks",
            label: "Actor Model & Lock-Free Ring Buffers",
            detail: "Isolates mutable state behind mailboxes or atomic CAS pointers for fault-tolerant telecoms, chat, and ultra-low-latency feeds.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare OS Thread Pools, Node.js Event Loops, Go Goroutines, and the Actor / Lock-Free model."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right concurrency model & primitive for 4 real workloads",
      scene: {
        kind: "conc-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick model by workload",
        moments: [
          {
            label: "I/O-Heavy Web API",
            html: true,
            text:
              rpPill("Winner: Async Event Loop or M:N Goroutines", "ok") +
              rpFlow("10k requests waiting 50 ms on DB", "Non-blocking I/O + Semaphore DB pool", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant waiter taking orders from 40 tables while the kitchen cooks</b> instead of hiring 40 waiters who each stand frozen staring at one oven!",
              ) +
              rpCard(
                "what",
                "Why Async Event Loop or Goroutines win",
                "A typical web <b>API (Application Programming Interface)</b> spends ~95% of its <b>50 ms (milliseconds)</b> request time waiting on <b>DB (Database)</b> queries, Redis caches, or downstream microservices. An <b>Async Event Loop</b> (Node.js/FastAPI) or <b>M:N Goroutines</b> (Go/Java Virtual Threads) handles 10,000+ concurrent requests using minimal <b>RAM (Random Access Memory)</b> — paired with a <b>Semaphore (K)</b> connection pool so you do not overwhelm the DB.",
              ) +
              rpCard(
                "bad",
                "Why giant OS thread pools lose",
                "Allocating 10,000 blocking OS threads burns ~10–20 <b>GB (gigabytes)</b> of stack RAM just to sit idle waiting on network packets.",
              ),
          },
          {
            label: "Video Encoding (CPU)",
            html: true,
            text:
              rpPill("Winner: Bounded OS Thread Pool (= CPU Cores)", "info") +
              rpFlow("8-core machine + Heavy 4K math", "Pool of 8 OS threads · Zero extra switches", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring <b>exactly 8 lumberjacks for 8 axes</b>: hiring 100 lumberjacks does not chop trees faster — they just waste time handing the 8 axes back and forth!",
              ) +
              rpCard(
                "what",
                "Why a Core-Sized Thread Pool wins for CPU-bound work",
                "Video transcoding, image resizing, and <b>ML (Machine Learning)</b> inference keep every <b>CPU (Central Processing Unit)</b> core at 100% with almost zero <b>I/O (Input/Output)</b> waiting. Spawning a bounded <b>OS (Operating System) Thread Pool</b> sized to your core count (<code>N = CPU cores</code>, e.g. 8 threads on an 8-core box) maximizes true parallelism while avoiding wasteful context switches and cache thrashing.",
              ) +
              rpCard(
                "bad",
                "Why a single Event Loop fails here",
                "Running heavy video math on a single-threaded Event Loop utilizes only 1 of your 8 cores and freezes every other incoming request.",
              ),
          },
          {
            label: "100k Chat Sockets",
            html: true,
            text:
              rpPill("Winner: Event Loop / Goroutines / Actors", "ok") +
              rpFlow("100,000 idle WebSockets", "~2–4 KB each → Fits in < 1 GB RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>silent switchboard with 100,000 indicator lights</b>: lights stay off while users read chat messages, and the operator only reacts the exact millisecond a light blinks!",
              ) +
              rpCard(
                "what",
                "Why OS Thread-Per-Connection collapses at 100k",
                "Holding <b>100,000</b> persistent <b>TCP (Transmission Control Protocol)</b> / WebSocket connections with 1:1 OS threads (<b>1–2 MB (megabytes)</b> stack each) would demand <b>100–200 GB (gigabytes) of RAM (Random Access Memory)</b>! Instead, use an <code>epoll</code>/<code>kqueue</code> <b>Event Loop</b>, <b>Go Goroutines (2 KB (kilobytes) stack)</b>, or <b>Elixir/Erlang Actors</b> (used by WhatsApp and Discord) so 100k mostly-idle sockets fit comfortably on a single server.",
              ) +
              rpCard(
                "good",
                "Production tip",
                "Pair lightweight sockets with per-room fan-out queues and backpressure so one slow mobile client cannot stall delivery for the whole chat room.",
              ),
          },
          {
            label: "Shared Counter",
            html: true,
            text:
              rpPill("Winner: Atomic CAS or Sharded Counters", "ok") +
              rpFlow("Millions of increments/sec", "Atomic CAS → Or per-core shards + sum", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving <b>each stadium gate its own handheld clicker</b> instead of making 50,000 fans line up to press one single clicker at Gate 1 — then adding the 8 clicker totals together once a second!",
              ) +
              rpCard(
                "what",
                "Why Atomic CAS (and Sharding) beat a Mutex",
                "Protecting a hot request counter or page-view metric with a global <b>Mutex</b> forces threads to sleep and wake up constantly. For moderate traffic, a single <b>Atomic CAS (Compare-And-Swap)</b> / <code>atomic.Add</code> instruction executes in nanoseconds with zero blocking. At extreme multi-core scale (32+ cores), even one atomic address suffers <b>CPU (Central Processing Unit)</b> cache-line bouncing — use <b>per-core sharded counters</b> (like Java's <code>LongAdder</code>) padded to <b>64-byte cache lines</b> and sum them on read.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Mentioning <b>per-core sharding + cache-line padding</b> to avoid false sharing immediately signals senior systems depth.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see which concurrency model and primitive wins — and why naive thread pools fail at scale."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Threads & Concurrency cleanly in an interview",
      scene: {
        kind: "conc-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second framework", "ok") +
              rpFlow("Workload (I/O vs CPU)", "Pick runtime → Guard shared state → Prevent deadlock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>3-step kitchen checklist</b>: pick the right staff model (waiters vs chefs), put clear traffic rules on shared pans (locks or atomic counters), and enforce one-way aisles so nobody ever deadlocks!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I start by classifying the workload: for <b>CPU (Central Processing Unit)</b>-bound tasks like video encoding, I size an <b>OS (Operating System) Thread Pool</b> to the core count for true parallelism; for <b>I/O (Input/Output)</b>-heavy APIs or 100k chat sockets, I use a non-blocking <b>Event Loop</b> or <b>M:N Goroutines (2 KB (kilobytes) stacks)</b>. Whenever threads share mutable <b>RAM (Random Access Memory)</b>, I pick the lightest safe primitive — <b>Atomic CAS (Compare-And-Swap)</b> for counters, <b>Read-Write Locks</b> for read-heavy caches, <b>Mutexes</b> for multi-field invariants, and <b>Semaphores</b> for bounded pools — while enforcing global lock ordering to make deadlocks impossible.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Connects workload physics (CPU vs I/O), runtime memory footprints, synchronization primitives, and deadlock prevention in one crisp 30-second pitch.",
              ),
          },
          {
            label: "Q1 · Mutex vs Sem",
            html: true,
            text:
              rpPill("Ownership vs Permit count", "info") +
              rpFlow("Mutex: 1 owner unlocks", "Semaphore (K): Any thread signals permit", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>personal house key</b> (Mutex — only the person who locked it unlocks it) versus a <b>50-spot parking lot counter</b> (Semaphore — any car leaving frees a spot for the next driver)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Even compared to a binary Semaphore (<code>K = 1</code>), a <b>Mutex</b> is different because of <b>strict thread ownership</b>: only the thread that locked the Mutex can unlock it, which lets the <b>OS (Operating System)</b> apply safety features like priority inheritance. A <b>Semaphore (K)</b> is a signaling permit counter with no owner — Thread A can acquire a permit and Thread B can release it — making it ideal for capping concurrency (like a 20-connection <b>DB (Database)</b> pool) or producer-consumer signaling.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “a Mutex is just a Semaphore with K = 1” — missing thread ownership is the #1 follow-up mistake interviewers catch!",
              ),
          },
          {
            label: "Q2 · Deadlock Fix",
            html: true,
            text:
              rpPill("Break 1 of 4 Coffman rules", "warn") +
              rpFlow("Lock Ordering (min → max ID)", "+ tryLock timeout & deadlock detector", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Fixing a <b>two-way hallway jam</b> by painting one-way arrows on the floor (Lock Ordering) and adding a 5-second step-back rule (<code>tryLock</code> timeout) if anyone gets stuck!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Deadlock requires all 4 Coffman conditions — Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait — so breaking any one prevents it. In backend code, my primary fix is <b>global lock ordering</b>: always acquire locks in ascending resource ID order (e.g., <code>lock(min(a, b))</code> then <code>lock(max(a, b))</code>), which mathematically eliminates Circular Wait. As a secondary safety net, I use bounded <b><code>tryLock(50 ms)</code></b> timeouts with randomized jitter so threads back off instead of hanging forever.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you can turn textbook Coffman theory into concrete production code patterns.",
              ),
          },
          {
            label: "Q3 · Threads vs Async",
            html: true,
            text:
              rpPill("RAM overhead & CPU blocking", "ok") +
              rpFlow("OS Threads: Multi-core CPU", "Async Event Loop: High-concurrency I/O", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Choosing between <b>8 heavy trucks for hauling boulders</b> (OS Threads for CPU math) versus <b>1 nimble bike courier dropping 10,000 envelopes</b> (Async Event Loop for I/O waits)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>OS (Operating System) Threads</b> shine for <b>CPU (Central Processing Unit)</b>-bound work because they run in true parallel across cores, but each thread costs <b>1–2 MB (megabytes)</b> of stack <b>RAM (Random Access Memory)</b> and kernel context switches. An <b>Async Event Loop</b> uses non-blocking <b>I/O (Input/Output)</b> on 1 thread to hold 100k sockets in tiny <b>KB (kilobytes)</b> with no Mutex locks, but a single heavy CPU calculation blocks everyone. Modern <b>M:N runtimes</b> like Go Goroutines or Java Virtual Threads bridge both: <b>2 KB</b> stacks for massive I/O plus automatic multi-core CPU scheduling.”</i>",
              ) +
              rpCard(
                "good",
                "Bonus clarity",
                "Never say “async is always faster” — async increases I/O concurrency, whereas raw single-request CPU speed still needs parallel cores.",
              ),
          },
          {
            label: "Q4 · False Sharing",
            html: true,
            text:
              rpPill("Hardware trap · 64-byte cache line", "bad") +
              rpFlow("2 variables on same 64B line", "Cores invalidate each other → 10× slower!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>students writing on opposite halves of the exact same sheet of paper</b>: even though they never touch each other's words, they still have to yank the entire sheet back and forth after every single letter!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>False Sharing</b> happens when two threads on different <b>CPU (Central Processing Unit)</b> cores modify two completely independent variables that happen to sit side-by-side inside the same <b>64-byte CPU cache line</b>. Even with zero locks, the CPU cache-coherency protocol invalidates the whole 64-byte line on every write, causing constant cache ping-ponging that can slow code down 5–10×. The fix is <b>cache-line padding / alignment</b> (e.g., <code>alignas(64)</code> in C++ or <code>@Contended</code> in Java) so each thread's hot counter lives on its own private 64-byte cache line.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Proves you understand how concurrency meets real CPU hardware, not just high-level language syntax.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second concurrency framework and all 4 classic senior-level interview questions."],
      learned: 5,
    }),
  ],
};
