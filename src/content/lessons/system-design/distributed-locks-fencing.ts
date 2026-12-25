import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Distributed Locks — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Core Idea       · Distributed Lock vs Fencing Token side by side
 *   2 Leases & Traps  · What, Why & Where, Acquire Lease, TTL Expiry, Crash Safety, GC Pause Bug, Split Brain
 *   3 Fencing Tokens  · What, Why & Where, Token 33, Token 34, Reject Old 33, Keep Alive, Efficiency vs Correct
 *   4 Real Systems    · Redis SET NX, Redlock Debate, etcd / ZooKeeper, DB Row / Advisory
 *   5 Choose          · Avoid Duplicate Email, Ledger Debit Safety, Single Leader Election, DB Inventory Update
 *   6 Interview       · Interactive whiteboard Q&As (Full flow, GC Pause Bug, Redlock Critique, Efficiency vs Safe, Crash Release)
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

export const distributedLocksLesson: Lesson = {
  slug: "distributed-locks-fencing",
  title: "Distributed Locks",
  subtitle:
    "Master time-bounded leases, TTL (Time To Live) crash safety, monotonic fencing tokens, and real lock systems (Redis, Redlock, etcd, ZooKeeper, and database locks) without falling for the GC (Garbage Collection) pause trap.",
  level: "Advanced",
  minutes: 16,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain why distributed locks require a TTL (Time To Live) lease for crash safety and an atomic owner check on unlock",
    "Walk through the GC (Garbage Collection) pause and split-brain bugs that break plain lease-based locks",
    "Use monotonic fencing tokens (33 → 34) validated by the storage server to guarantee strict write correctness",
    "Compare Redis SET NX PX, the Redlock debate, etcd / ZooKeeper consensus locks, and DB (Database) row or advisory locks",
    "Separate efficiency locks from correctness locks to choose the right locking strategy in system design interviews",
  ],
  steps: [
    base({
      short: "Core Idea",
      tag: "PROBLEM",
      title: "Two building blocks behind safe distributed coordination",
      scene: {
        kind: "locks-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Lock vs Fencing Token",
        moments: [
          {
            label: "1 · Distributed Lock",
            html: true,
            text:
              rpPill("One worker at a time", "info") +
              rpFlow("Many servers compete", "Shared coordinator grants 1 timed lease", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single physical bathroom key hanging behind a cafe counter</b>: only the customer holding the key can enter, and if they wander off, the barista uses a timer to reclaim the key so the line never freezes forever!",
              ) +
              rpCard(
                "what",
                "What a distributed lock does",
                "A <b>distributed lock</b> coordinates separate servers across a network so only <b>one worker</b> runs a critical section at a time (like charging a card or running a scheduled job). Because any machine can crash, the lock is granted as a time-bounded <b>lease</b> with a <b>TTL (Time To Live)</b> — for example, 30 seconds — so it auto-expires if the holder dies.",
              ) +
              rpCard(
                "bad",
                "Hidden catch",
                "A lease alone cannot stop a frozen worker from waking up after its <b>TTL (Time To Live)</b> expires and overwriting a newer worker's data!",
              ),
          },
          {
            label: "2 · Fencing Token",
            html: true,
            text:
              rpPill("Proof of newest lock", "ok") +
              rpFlow("Lock grants Token 33 → 34", "Storage rejects stale write with Token 33", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hotel keycard that upgrades the door lock from version 33 to 34</b> the instant a new guest checks in: even if the previous guest kept their old plastic card #33, the door reader sees <code>33 &lt; 34</code> and refuses to open!",
              ) +
              rpCard(
                "what",
                "What a fencing token adds",
                "A <b>fencing token</b> is a strictly increasing number (<code>33, 34, 35…</code>) issued by the lock service every time it grants a lock. Every write to the downstream <b>DB (Database)</b> or storage server includes that token, and storage rejects any write carrying a token lower than the highest one it has already seen.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Mentioning fencing tokens immediately proves you understand that <b>the storage layer — not just the lock server — must enforce correctness</b>.",
              ),
          },
        ],
      },
      text: ["Click each pillar to compare what a timed distributed lock solves vs why a monotonic fencing token is required for strict safety."],
      learned: 1,
    }),

    base({
      short: "Leases & Traps",
      tag: "TECHNIQUE",
      title: "How lease-based distributed locks work — and the traps that break them",
      scene: {
        kind: "locks-leases",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Leases & failure traps",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Time-bounded mutex", "info") +
              rpFlow("Worker requests key", "Lock service grants lease + TTL (Time To Live)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Renting a <b>library study room with a 30-minute whiteboard reservation</b>: your name on the shared board blocks other groups from walking in, and your slot automatically clears when the timer runs out.",
              ) +
              rpCard(
                "what",
                "What a lease-based distributed lock is",
                "Inside one process, threads share memory and use a local mutex. Across separate servers with no shared memory, workers coordinate through an external lock store (like Redis, etcd, or a <b>DB (Database)</b>). A <b>lease</b> attaches a <b>TTL (Time To Live)</b> — say 30 seconds — so the lock cannot stay stuck forever.",
              ) +
              rpCard(
                "why",
                "Key mental model",
                "A distributed lock is not a forever-held padlock; it is a <b>temporary rental contract</b> backed by a countdown timer.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Cross-machine coordination", "ok") +
              rpFlow("Multiple replicas online", "Serialize critical work across nodes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Three <b>checkout cashiers sharing one coupon book</b>: without a shared sign-out sheet at the manager's desk, two cashiers might redeem the exact same one-time voucher at the same millisecond!",
              ) +
              rpCard(
                "what",
                "Why & where teams use distributed locks",
                "Whenever you scale an app to multiple servers, local in-memory locks only protect threads on <i>that single machine</i>. Teams reach for distributed locks to prevent duplicate scheduled jobs (sending the same invoice twice), elect a single active cluster leader, or serialize updates to an external storage system that lacks native transactions.",
              ) +
              rpCard(
                "good",
                "First rule of thumb",
                "Before adding a separate lock service, ask whether your existing <b>DB (Database)</b> can already enforce the rule with a unique constraint or row lock.",
              ),
          },
          {
            label: "3 · Acquire Lease",
            html: true,
            text:
              rpPill("Atomic create-if-absent", "ok") +
              rpFlow("Worker A: acquire(key, id=A, 30s)", "OK · Worker B gets BUSY", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two runners reaching for the <b>only relay baton on a table</b>: the lock server acts as the referee who hands it atomically to Runner A and writes A's badge number on the clipboard so Runner B immediately knows to wait.",
              ) +
              rpCard(
                "what",
                "How atomic lease acquisition works",
                "Worker A must create the lock key <i>and</i> set its <b>TTL (Time To Live)</b> in <b>one atomic operation</b> — for example, <code>SET lock:order_42 uuid_A NX PX 30000</code> where <b>NX (Not Exists)</b> ensures only the first caller wins and <b>PX (Expire in Milliseconds)</b> sets a 30,000 <b>ms (milliseconds)</b> lease. If you used two separate commands and crashed between them, the lock would exist with no expiry!",
              ) +
              rpCard(
                "why",
                "Why the unique owner value matters",
                "Storing a random per-worker value (like <code>uuid_A</code>) lets the lock service verify who truly owns the lock when someone tries to release it later.",
              ),
          },
          {
            label: "4 · TTL Expiry",
            html: true,
            text:
              rpPill("Automatic countdown release", "warn") +
              rpFlow("Clock ticks 30s → 0s", "Key auto-deleted · Next worker can acquire", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>parking meter expiring at noon</b>: even if the driver never comes back to press a checkout button, the spot becomes free automatically once the timer hits zero.",
              ) +
              rpCard(
                "what",
                "How TTL (Time To Live) expiry works",
                "Every lease carries a server-side countdown — its <b>TTL (Time To Live)</b>. When the timer reaches zero, the lock server deletes the key automatically, allowing Worker B to acquire the lock on its next retry.",
              ) +
              rpCard(
                "bad",
                "The Goldilocks dilemma",
                "Pick a <b>TTL (Time To Live)</b> too short (say 2 seconds) and slow normal jobs lose their lock mid-flight; pick it too long (say 10 minutes) and a crashed worker stalls everyone for 10 painful minutes!",
              ),
          },
          {
            label: "5 · Crash Safety",
            html: true,
            text:
              rpPill("Liveness + safe unlock", "ok") +
              rpFlow("Worker A crashes", "TTL expires → No deadlock · Safe CAS unlock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Returning a <b>rental car with a matching key-tag check</b>: you only unlock and clear the reservation if the tag matches <i>your</i> contract, never accidentally canceling the next driver's booking!",
              ) +
              rpCard(
                "what",
                "Surviving crashes & avoiding accidental deletes",
                "If Worker A loses power mid-task, the <b>TTL (Time To Live)</b> guarantees liveness so the system recovers without manual intervention. When a healthy Worker A finishes, it must never run a blind <code>DEL lock_key</code> — if its lease had already expired, it would delete <i>Worker B's</i> active lock! Instead, it runs an atomic <b>CAS (Compare-And-Swap)</b> or Lua script: delete <i>only if</i> <code>current_value == uuid_A</code>.",
              ) +
              rpCard(
                "good",
                "Two-part safety rule",
                "Always combine <b>atomic acquire with TTL</b> + <b>atomic owner-checked release</b>.",
              ),
          },
          {
            label: "6 · GC Pause Bug",
            html: true,
            text:
              rpPill("Classic correctness killer", "bad") +
              rpFlow("Worker A freezes 35s (GC pause)", "Lease expires → Worker B runs → A wakes & overwrites!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>chef who zones out for 35 seconds while holding a spatula</b>: the head chef assumes they quit and assigns Chef B to plate the dish, then Chef A snaps out of it and dumps salt onto Chef B's finished meal!",
              ) +
              rpCard(
                "what",
                "How the GC (Garbage Collection) pause bug breaks plain locks",
                "Worker A acquires a 30-second lease, then hits a stop-the-world <b>GC (Garbage Collection)</b> pause (or a long network stall) lasting 35 seconds. While Worker A is frozen, its <b>TTL (Time To Live)</b> expires, Worker B acquires the lock, and Worker B writes clean data to storage. Moments later, Worker A wakes up — completely unaware time passed — and sends its queued write, <b>silently corrupting Worker B's update</b>!",
              ) +
              rpCard(
                "bad",
                "Why checking the lock again doesn't fix it",
                "Even if Worker A checked “do I still hold the lock?” right before writing, a <b>GC (Garbage Collection)</b> pause can strike in the tiny 1 <b>ms (milliseconds)</b> gap <i>after</i> the check and <i>before</i> the packet hits storage.",
              ),
          },
          {
            label: "7 · Split Brain",
            html: true,
            text:
              rpPill("Two simultaneous holders", "bad") +
              rpFlow("Clock jump or async failover", "Worker A & Worker B both believe they hold lock", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>manager handing out a spare key before checking the backup clipboard</b> after a power blink: now two staff members are editing the exact same ledger at the exact same moment!",
              ) +
              rpCard(
                "what",
                "Other ways two workers overlap (split brain)",
                "<b>GC (Garbage Collection)</b> pauses are not the only culprit. Three more real-world gremlins trigger split brain:<br/>• <b>Async replica failover:</b> Worker A writes the lock to a primary Redis node, the primary crashes before copying the key to its replica, the replica promotes to primary, and Worker B immediately acquires the “same” lock.<br/>• <b>Network packet delay:</b> Worker A's write packet gets stuck in a switch buffer and arrives late after B takes over.<br/>• <b>Clock jumps:</b> An <b>NTP (Network Time Protocol)</b> clock step jumps a server forward, expiring a lease early.",
              ) +
              rpCard(
                "why",
                "The big lesson",
                "Because you cannot prevent process pauses or network delays, a lease alone is <b>never enough for strict correctness</b> — you need fencing tokens (Step 3).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Lease Lifecycle & Failure Traps",
        subtitle: "How a time-bounded distributed lock starts safely — and how pauses, failover, or clock jumps still break it.",
        chain: ["Acquire with TTL", "Work safely", "Crash or GC pause", "TTL expires early", "Two writers overlap"],
        items: [
          {
            badge: "Acquire",
            label: "Create lock + TTL (Time To Live) atomically",
            detail: "Store a unique owner value with NX (Not Exists) and PX (Expire in Milliseconds) in one atomic step.",
            tone: "ok",
          },
          {
            badge: "Unlock",
            label: "Release only if owner ID matches",
            detail: "Use an atomic CAS (Compare-And-Swap) or Lua check-and-delete so a slow worker never deletes someone else's lock.",
            tone: "info",
          },
          {
            badge: "Pause",
            label: "GC (Garbage Collection) or network stall hits",
            detail: "Worker A freezes longer than its TTL (Time To Live) without realizing its lease has vanished.",
            tone: "warn",
          },
          {
            badge: "Overlap",
            label: "Split brain corrupts storage",
            detail: "Worker B legitimately acquires the expired lock, then Worker A wakes up and overwrites B's state.",
            tone: "bad",
          },
        ],
      },
      text: ["Step through 1→7 to learn how leases and TTL (Time To Live) work, why atomic owner-checked unlock matters, and how GC (Garbage Collection) pauses and split brain break plain locks."],
      learned: 2,
    }),

    base({
      short: "Fencing Tokens",
      tag: "TECHNIQUE",
      title: "Fencing tokens: making the storage server reject stale writers",
      scene: {
        kind: "locks-fencing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Monotonic fencing tokens",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Strictly increasing counter", "info") +
              rpFlow("Every lock grant → token++", "Storage tracks highest token seen", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>deli ticket dispenser paired with a smart counter display</b>: once the counter starts serving ticket #34, any late customer waving old ticket #33 is politely turned away!",
              ) +
              rpCard(
                "what",
                "What a fencing token is",
                "A <b>fencing token</b> is a monotonically increasing integer (<code>33 → 34 → 35</code>) returned by a consensus-backed lock service every time a lock is acquired. The worker attaches that token to every write request, and the downstream storage server or <b>DB (Database)</b> saves the highest token accepted so far.",
              ) +
              rpCard(
                "good",
                "Why it is bulletproof",
                "Even if a client freezes for 10 minutes or a network packet wanders around the internet, its old token can never beat a newer token.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Storage enforces the fence", "ok") +
              rpFlow("Lock service issues token", "DB / Storage validates token ≥ last_token", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stadium gate scanner</b> instead of an honor-system wristband: the ticket booth issues sequential pass numbers, and the turnstile itself blocks any outdated pass!",
              ) +
              rpCard(
                "what",
                "Why storage must check the token — and where it applies",
                "A lock service sits on the side; it cannot physically reach into a frozen server's memory and stop a packet already in flight. By checking the fencing token <i>inside the storage server</i> (for example, an atomic <b>SQL (Structured Query Language)</b> update <code>WHERE fencing_token &lt; 34</code>), the final destination closes the race window completely. Use this for financial ledgers, shared file writes, leader-written logs, and inventory stores.",
              ) +
              rpCard(
                "why",
                "Watch out",
                "If your downstream resource cannot check a token (like sending an email via a third-party webhook), fencing tokens cannot block it — use idempotency keys instead.",
              ),
          },
          {
            label: "3 · Token 33",
            html: true,
            text:
              rpPill("First grant · Token 33", "info") +
              rpFlow("Worker A acquires lock → Token 33", "Worker A hits a 35s GC pause!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Worker A picking up <b>work order #33</b>, stepping into an elevator with zero cell signal, and getting stuck between floors before reaching the warehouse!",
              ) +
              rpCard(
                "what",
                "Step 1 of the timeline: Worker A pauses",
                "The lock service grants the lease to Worker A along with monotonic fencing token <b>33</b>. Before Worker A's write reaches the storage server, Worker A suffers a long <b>GC (Garbage Collection)</b> pause (35 seconds) — longer than its 30-second <b>TTL (Time To Live)</b>.",
              ) +
              rpCard(
                "why",
                "Notice what has NOT happened yet",
                "Worker A's write carrying token <code>33</code> is still sitting paused inside Worker A's memory, waiting to be sent.",
              ),
          },
          {
            label: "4 · Token 34",
            html: true,
            text:
              rpPill("Next grant · Token 34", "ok") +
              rpFlow("Worker B acquires → Token 34", "Storage writes & records last_token = 34", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The warehouse receiving <b>work order #34</b> from Worker B, completing the shipment, and writing <b>“Newest order processed: #34”</b> in bold marker on the whiteboard!",
              ) +
              rpCard(
                "what",
                "Step 2 of the timeline: Worker B advances the fence",
                "Worker A's 30-second lease expires. Worker B requests the lock, receives the next monotonic token <b>34</b>, and writes its update with <code>token = 34</code> to the storage server. Because <code>34 &gt; 32</code> (the previous value), storage accepts the write and updates its stored marker to <code>last_token = 34</code>.",
              ) +
              rpCard(
                "good",
                "Fence is now raised",
                "From this exact instant onward, the storage server refuses any token lower than <b>34</b>.",
              ),
          },
          {
            label: "5 · Reject Old 33",
            html: true,
            text:
              rpPill("Stale write blocked!", "ok") +
              rpFlow("Worker A sends write (Token 33)", "Storage checks 33 < 34 → REJECTED!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Worker A finally stepping out of the stuck elevator waving <b>order #33</b> — the warehouse clerk glances at <b>#34</b> on the whiteboard and stamps #33 <b>“EXPIRED — DO NOT APPLY”</b>!",
              ) +
              rpCard(
                "what",
                "Step 3 of the timeline: zero data corruption",
                "Worker A wakes up from its <b>GC (Garbage Collection)</b> pause, still believing it holds the lock, and sends its delayed write tagged with token <b>33</b>. The storage server compares <code>33 &lt; 34</code> and immediately rejects the request. Worker B's clean state stays 100% intact!",
              ) +
              rpCard(
                "good",
                "Why this beats clock math",
                "Notice we relied on simple integer comparison (<code>33 &lt; 34</code>), <i>not</i> synchronized wall clocks or trusting that clients never pause.",
              ),
          },
          {
            label: "6 · Keep Alive",
            html: true,
            text:
              rpPill("Heartbeat lease renewal", "info") +
              rpFlow("Healthy worker running > 20s", "Background thread renews TTL (+30s)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Feeding <b>another quarter into a parking meter every 10 minutes</b> while you are still inside the shop: it keeps your spot alive during a long errand, yet if you faint inside, the meter still expires cleanly!",
              ) +
              rpCard(
                "what",
                "How keep-alive (watchdog) renewal helps — and its limit",
                "For long-running jobs whose duration is hard to predict, libraries (like Redisson's watchdog or etcd's <code>KeepAlive</code>) run a background heartbeat every 10 seconds to refresh the 30-second <b>TTL (Time To Live)</b>. This prevents healthy slow jobs from losing their lock prematurely.",
              ) +
              rpCard(
                "bad",
                "Do not confuse keep-alive with fencing",
                "A background thread inside the same process pauses right alongside your app during a stop-the-world <b>GC (Garbage Collection)</b> pause — or if the heartbeat runs in a separate helper process while your worker stalls, it can renew a deadlocked worker's lease! Keep-alive improves liveness; <b>fencing tokens</b> guarantee safety.",
              ),
          },
          {
            label: "7 · Efficiency vs Correct",
            html: true,
            text:
              rpPill("The 2 reasons to lock", "warn") +
              rpFlow("Efficiency = save work", "Correctness = prevent corruption", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Choosing between a <b>“Please don't double-clean this room” sticky note</b> (Efficiency — minor annoyance if two cleaners overlap) versus a <b>bank vault dual-key interlock</b> (Correctness — disaster if two transfers collide)!",
              ) +
              rpCard(
                "what",
                "Martin Kleppmann's efficiency vs correctness split",
                "Every distributed lock serves one of two goals:<br/>• <b>Efficiency:</b> Avoid doing the same expensive work twice (like sending a reminder email or running an analytics rollup). If a rare failover lets two workers overlap, you waste a little compute, nothing corrupts.<br/>• <b>Correctness:</b> Prevent data corruption, double charges, or split-brain writes. If two workers overlap, money or data breaks — you <b>must</b> use monotonic fencing tokens or <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> database transactions.",
              ) +
              rpCard(
                "why",
                "Interview superpower",
                "Naming “Efficiency vs Correctness” first lets you justify a lightweight Redis lock when overlap is harmless, and a consensus fencing lock or <b>DB (Database)</b> transaction when overlap is fatal.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Monotonic Fencing Token Flow",
        subtitle: "How sequential tokens issued by the lock service and verified by storage defeat GC (Garbage Collection) pauses.",
        chain: ["Grant Token 33", "Worker A pauses", "Grant Token 34", "Storage saves 34", "Reject stale 33"],
        items: [
          {
            badge: "Token 33",
            label: "Lock service issues monotonic token 33",
            detail: "Worker A receives the lease and token 33, then freezes in a stop-the-world GC (Garbage Collection) pause.",
            tone: "info",
          },
          {
            badge: "Token 34",
            label: "Lease expires & Worker B gets token 34",
            detail: "The consensus-backed lock service increments the counter to 34 and grants the lock to Worker B.",
            tone: "ok",
          },
          {
            badge: "Fence",
            label: "Storage records last_token = 34",
            detail: "Worker B writes with token 34; the storage server persists both the new data and the high-water token 34.",
            tone: "ok",
          },
          {
            badge: "Reject",
            label: "Stale write with token 33 is blocked",
            detail: "Worker A wakes up and sends token 33; storage checks 33 < 34 and rejects it with zero data corruption.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to trace Token 33 vs Token 34, see how keep-alive heartbeats fit in, and separate Efficiency locks from Correctness locks."],
      learned: 3,
    }),

    base({
      short: "Real Systems",
      tag: "TECHNIQUE",
      title: "Four real-world locking systems and their exact trade-offs",
      scene: {
        kind: "locks-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Real locking systems",
        moments: [
          {
            label: "1/4 · Redis SET NX",
            html: true,
            text:
              rpPill("Fast ~1 ms · Efficiency lock", "ok") +
              rpFlow("SET key uuid NX PX 30000", "Unlock via atomic Lua check-and-DEL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>lightning-fast whiteboard at the front desk</b>: grabbing or erasing a slot takes 1 millisecond, yet if the power blinks before the backup notebook copies the board, a name can vanish!",
              ) +
              rpCard(
                "what",
                "How single-node Redis locking works",
                "Acquire atomically with <code>SET lock:job1 uuid_A NX PX 30000</code> — <b>NX (Not Exists)</b> writes only if absent and <b>PX (Expire in Milliseconds)</b> sets a 30,000 <b>ms (milliseconds)</b> <b>TTL (Time To Live)</b>. Release with an atomic Lua script that checks <code>GET lock:job1 == uuid_A</code> before calling <code>DEL</code>.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Sub-millisecond speed (~1 <b>ms (milliseconds)</b>), ideal for <b>Efficiency</b> locks — but Redis replication is asynchronous, so a primary crash can drop an acquired lock on failover, and Redis does not provide consensus-backed fencing tokens.",
              ),
          },
          {
            label: "2/4 · Redlock Debate",
            html: true,
            text:
              rpPill("Controversial · Wall-clock risk", "warn") +
              rpFlow("Acquire 3 of 5 Redis nodes", "Still vulnerable to NTP jumps & no fencing", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking <b>5 separate stopwatches in different rooms</b> to agree on your 30-second turn: if one room's wall clock jumps ahead or you freeze in the hallway, the stopwatches disagree and offer no sequential ticket number!",
              ) +
              rpCard(
                "what",
                "How Redlock works & Martin Kleppmann's critique",
                "<b>Redlock</b> runs 5 independent Redis primaries (no replication) and tries to acquire <code>SET NX PX</code> on a majority (3 of 5) faster than a small timeout. <b>Martin Kleppmann's famous critique</b> showed two flaws for strict correctness:<br/>1. <b>Clock dependence:</b> An <b>NTP (Network Time Protocol)</b> clock jump on one Redis node can expire a lease early, letting a second client acquire a 3-of-5 majority.<br/>2. <b>No fencing token:</b> Redlock does not generate a monotonic counter, so a <b>GC (Garbage Collection)</b> pause on Client A can still overwrite Client B.",
              ) +
              rpCard(
                "why",
                "Senior takeaway",
                "If you only need <b>Efficiency</b>, single-node Redis is simpler and cheaper; if you need <b>Correctness</b>, use etcd/ZooKeeper with fencing tokens or a <b>DB (Database)</b> transaction instead of Redlock.",
              ),
          },
          {
            label: "3/4 · etcd / ZooKeeper",
            html: true,
            text:
              rpPill("Consensus + Fencing · ~15 ms", "info") +
              rpFlow("Raft / Zab (ZooKeeper Atomic Broadcast) majority quorum", "Ephemeral lease + monotonic revision token", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>parliamentary clerk with a numbered ledger</b>: a majority of members must sign off on every new chair, and every signature carries an official rising sequence number that downstream vaults verify!",
              ) +
              rpCard(
                "what",
                "How etcd & Apache ZooKeeper deliver true correctness",
                "Both <b>etcd</b> (Raft consensus) and <b>Apache ZooKeeper</b> (Zab consensus) replicate every lock write across a majority quorum before acknowledging, eliminating async failover loss. Even better, both automatically produce a strictly increasing number on every write — <code>mod_revision</code> in etcd and <code>zxid</code> (transaction ID) in ZooKeeper — which acts as a <b>ready-made fencing token</b>!",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Higher write latency (~10–30 <b>ms (milliseconds)</b>) and lower lock throughput than Redis, plus operational complexity — best for leader election, cluster metadata, and high-stakes correctness locks.",
              ),
          },
          {
            label: "4/4 · DB Row / Advisory",
            html: true,
            text:
              rpPill("Zero extra infra · ACID safe", "ok") +
              rpFlow("SELECT ... FOR UPDATE / CAS", "Lock & data live in one ACID transaction", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking the <b>actual filing cabinet drawer while you edit the folder inside</b> instead of walking across the building to sign a separate clipboard — nobody else can touch that row until you commit!",
              ) +
              rpCard(
                "what",
                "Using your existing DB (Database) for locks",
                "If the data you are protecting already lives in PostgreSQL or MySQL, you often do not need an external lock server at all:<br/>• <b>Pessimistic row lock:</b> <b>SQL (Structured Query Language)</b> <code>SELECT * FROM accounts WHERE id = 7 FOR UPDATE</code> holds the lock inside an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction.<br/>• <b>Optimistic CAS (Compare-And-Swap):</b> <code>UPDATE inventory SET qty = qty - 1, version = version + 1 WHERE id = 7 AND version = 33</code> — no long-held lock at all!<br/>• <b>Advisory locks:</b> <code>pg_advisory_lock(key)</code> binds a lightweight lock to your database session and auto-releases if the connection drops.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Zero new infrastructure to operate, zero sync bugs between lock server and storage, and native <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> rollback on crash.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Picking a Real Lock Implementation",
        subtitle: "Match your safety requirement and latency budget to the right production locking tool.",
        chain: ["Redis SET NX", "Skip Redlock", "etcd / ZooKeeper", "DB Row / CAS"],
        items: [
          {
            badge: "Redis",
            label: "Single-node Redis SET NX PX (~1 ms)",
            detail: "Blazing fast with Lua owner-checked unlock; best for efficiency locks where rare failover overlap is tolerable.",
            tone: "ok",
          },
          {
            badge: "Redlock",
            label: "Know the Redlock debate",
            detail: "5-node quorum still relies on wall clocks (NTP jumps) and lacks monotonic fencing tokens for strict correctness.",
            tone: "warn",
          },
          {
            badge: "Consensus",
            label: "etcd / ZooKeeper (~15 ms)",
            detail: "Raft/Zab (ZooKeeper Atomic Broadcast) majority quorum with built-in monotonic revision numbers (mod_revision / zxid) that act as fencing tokens.",
            tone: "info",
          },
          {
            badge: "Database",
            label: "DB (Database) row lock, advisory lock, or CAS",
            detail: "Keep lock and data inside one ACID (Atomicity, Consistency, Isolation, Durability) transaction when state already lives in SQL.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare Redis SET NX PX, the Redlock debate, etcd / ZooKeeper consensus locks, and DB (Database) row or advisory locks."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right distributed locking strategy for 4 real workloads",
      scene: {
        kind: "locks-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick lock by workload",
        moments: [
          {
            label: "Avoid Duplicate Email",
            html: true,
            text:
              rpPill("Winner: Redis SET NX PX", "ok") +
              rpFlow("Cron triggers on 5 pods", "SET email:user_9 uuid NX PX 60000 (~1 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Five <b>assistants seeing the same morning reminder on a shared calendar</b>: the first one who checks the box in 1 second sends the weekly newsletter, and if a rare glitch ever sends two, nobody loses money!",
              ) +
              rpCard(
                "what",
                "Why single-node Redis SET NX PX wins",
                "Preventing duplicate weekly digest emails is a textbook <b>Efficiency</b> lock. Using <code>SET key uuid NX PX 60000</code> (<b>NX (Not Exists)</b> + <b>PX (Expire in Milliseconds)</b> = 60,000 <b>ms (milliseconds)</b>) gives ~1 <b>ms (milliseconds)</b> latency and trivial setup. Even if Redis fails over once a year and one user gets a duplicate email, the business impact is tiny.",
              ) +
              rpCard(
                "good",
                "Bonus tip",
                "Pair it with an email-provider idempotency header if you want extra deduplication without paying consensus latency.",
              ),
          },
          {
            label: "Ledger Debit Safety",
            html: true,
            text:
              rpPill("Winner: DB ACID + Fencing / Idempotency", "info") +
              rpFlow("Debit $500 from Account 7", "ACID row lock / CAS + idempotency key", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank teller locking the actual ledger page and stamping a unique receipt number</b> — never trusting a loose sticky note on the lobby wall to prevent a double withdrawal!",
              ) +
              rpCard(
                "what",
                "Why DB (Database) ACID or fencing tokens win",
                "Money is a strict <b>Correctness</b> problem: a <b>GC (Garbage Collection)</b> pause or Redis failover causing a double debit is unacceptable. Wrap the balance check and debit inside a <b>DB (Database)</b> <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction using <b>SQL (Structured Query Language)</b> <code>SELECT ... FOR UPDATE</code> (or optimistic <b>CAS (Compare-And-Swap)</b>) plus a unique idempotency key. If writing to an external ledger store, require an etcd/ZooKeeper <b>fencing token</b>.",
              ) +
              rpCard(
                "bad",
                "Why plain Redis / Redlock fails here",
                "Without storage-enforced fencing or database atomicity, a paused worker can wake up and debit the same account twice.",
              ),
          },
          {
            label: "Single Leader Election",
            html: true,
            text:
              rpPill("Winner: etcd / ZooKeeper + Fencing Epoch", "info") +
              rpFlow("3 controller nodes compete", "Consensus lease + rising epoch token (34)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Electing <b>one air-traffic controller for a runway with a numbered shift badge</b>: if Controller #33 loses radio signal and Controller #34 takes over, pilots ignore any late command tagged #33!",
              ) +
              rpCard(
                "what",
                "Why etcd / ZooKeeper wins for leader election",
                "Cluster controllers (like Kubernetes control planes or Kafka partition leaders) need <b>at most one active leader</b> issuing commands. <b>etcd</b> or <b>ZooKeeper</b> grants an ephemeral consensus lease with a monotonic revision (epoch/term) that downstream workers check as a <b>fencing token</b>, shutting out any deposed zombie leader immediately.",
              ) +
              rpCard(
                "good",
                "Why ~15 ms latency is totally fine",
                "Leader elections happen rarely (only on startup or node failure), so consensus latency never sits on the hot user request path.",
              ),
          },
          {
            label: "DB Inventory Update",
            html: true,
            text:
              rpPill("Winner: DB Row Lock or Optimistic CAS", "ok") +
              rpFlow("Reserve last item (stock = 1)", "UPDATE ... WHERE stock >= 1 AND version = 33", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Crossing out the <b>last concert seat directly on the master seating chart</b> instead of hiring a separate bouncer across the street — the chart itself guarantees only one buyer's pen mark wins!",
              ) +
              rpCard(
                "what",
                "Why skipping an external lock server wins",
                "When the inventory count already lives in your <b>DB (Database)</b>, adding Redis or etcd creates extra network hops and split-brain surface area for zero benefit. Use <b>SQL (Structured Query Language)</b> <code>UPDATE items SET stock = stock - 1, version = version + 1 WHERE id = 99 AND stock &gt;= 1 AND version = 33</code> (optimistic <b>CAS (Compare-And-Swap)</b>) or <code>SELECT ... FOR UPDATE</code> under high contention.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Knowing when <i>not</i> to introduce a distributed lock server is a hallmark of senior engineering judgment.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see whether Redis SET NX PX, etcd / ZooKeeper with fencing, or a native DB (Database) lock wins."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Distributed Locks & Fencing Tokens in an interview",
      scene: {
        kind: "locks-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("Lease (TTL) + Safe Unlock", "Fencing Token (33 < 34) at Storage", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two halves of one safety shield</b>: a timed <i>lease</i> prevents deadlocks when a server crashes, and a rising <i>fencing token</i> checked by storage stops a paused zombie server from corrupting data!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A distributed lock always needs a <b>TTL (Time To Live)</b> lease so a crashed worker never deadlocks the system, plus an atomic owner-token check on unlock so one worker never deletes another's lock. However, a lease alone cannot prevent corruption if a worker hits a long <b>GC (Garbage Collection)</b> pause and wakes up after its lease expires. For strict correctness, the lock service must issue a monotonic <b>fencing token</b> (33, 34, 35) that the storage layer validates — rejecting any stale token. I pick lightweight Redis <code>SET NX PX</code> for efficiency locks, and etcd/ZooKeeper with fencing or native <b>DB (Database)</b> <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> locks for correctness.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits leases, safe unlock, the GC pause failure mode, fencing tokens, and Efficiency vs Correctness in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · GC Pause Bug",
            html: true,
            text:
              rpPill("Most-asked failure mode", "bad") +
              rpFlow("Worker A pauses > TTL", "B writes Token 34 → Storage blocks A's Token 33", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>runner who freezes mid-race</b> while the baton is handed to Runner #34 — when Runner #33 finally jogs to the finish line, the judge checks the baton number and discards #33!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If Worker A acquires a 30-second lease and hits a 35-second stop-the-world <b>GC (Garbage Collection)</b> pause, its lease expires and Worker B acquires the lock and writes cleanly. When Worker A wakes up, it still believes it holds the lock and overwrites B's data. Checking the lock again before writing doesn't fix it because a pause can hit right after the check. The real fix is a monotonic <b>fencing token</b> issued by the lock service and verified by the storage server: B writes with token 34, and storage rejects A's stale write with token 33.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you truly understand asynchronous networks and process pauses instead of assuming locks magically serialize writes.",
              ),
          },
          {
            label: "Q2 · Redlock Critique",
            html: true,
            text:
              rpPill("Distributed systems depth", "warn") +
              rpFlow("5-node Redis Redlock", "Clock-dependent (NTP) · No fencing tokens", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Paying for <b>5 locks on a wooden fence with no gatekeeper</b>: more complicated than 1 lock, yet still unable to stop a stale keycard or a jumping wall clock!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Redlock tries to acquire a lock across a majority of 5 independent Redis nodes to survive single-node crashes. As Martin Kleppmann pointed out, Redlock still depends on bounded wall-clock drift — an <b>NTP (Network Time Protocol)</b> jump can expire a lease early — and it does not issue monotonic fencing tokens to stop paused clients. So Redlock sits in an awkward middle ground: for <b>Efficiency</b>, single-node Redis is simpler; for <b>Correctness</b>, I use a consensus store like etcd/ZooKeeper with fencing tokens or a <b>DB (Database)</b> transaction.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows you know the real-world trade-offs behind famous distributed systems debates rather than blindly citing Redlock.",
              ),
          },
          {
            label: "Q3 · Efficiency vs Safe",
            html: true,
            text:
              rpPill("Pragmatic tool picker", "info") +
              rpFlow("Ask: what breaks on 2s overlap?", "Wasted work → Redis · Corruption → Fencing/DB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Deciding whether you need a <b>plastic “Occupied” slider on a meeting room</b> (Efficiency) or a <b>surgical safety checklist</b> (Correctness) — always match the lock cost to the blast radius!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I start by asking: if two workers accidentally overlap for two seconds, what breaks? If it only wastes a bit of compute or sends a rare duplicate notification, that's an <b>Efficiency</b> lock — fast single-node Redis <code>SET NX PX</code> (~1 <b>ms (milliseconds)</b>) is ideal. If overlap causes double billing, overselling, or data corruption, that's a <b>Correctness</b> lock — I use a consensus-backed fencing token (etcd/ZooKeeper) checked by storage, or keep the lock and state together in a <b>DB (Database)</b> <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Separates pragmatic architects from engineers who over-engineer every problem with heavy consensus.",
              ),
          },
          {
            label: "Q4 · Crash Release",
            html: true,
            text:
              rpPill("Liveness & safe cleanup", "ok") +
              rpFlow("Crash → TTL auto-expires", "Normal exit → Atomic CAS / Lua owner check", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hotel room with automatic checkout at 11 AM</b> plus a <b>front-desk ID check</b> when checking out early — a vanished guest never blocks the room forever, and nobody can accidentally check out the next guest!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Every distributed lock must be a time-bounded lease with a <b>TTL (Time To Live)</b> set atomically at acquire time (<code>NX</code> + <code>PX</code>), so if the holder crashes mid-work, the lock auto-releases when the timer expires. For long jobs, a background keep-alive thread extends the lease while the worker is healthy. On normal release, I never run a blind <code>DEL</code> — I run an atomic <b>CAS (Compare-And-Swap)</b> or Lua script that deletes the key only if its stored value still matches my unique worker ID.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Verifies you handle both halves of lock lifecycle hygiene: crash recovery (TTL) and safe unlock (atomic owner check).",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on GC (Garbage Collection) pauses, Redlock, Efficiency vs Correctness, and crash-safe lock release."],
      learned: 5,
    }),
  ],
};
