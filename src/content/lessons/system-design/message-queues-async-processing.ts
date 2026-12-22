import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Message Queues & Asynchronous Processing (CMP019).
 * Follows the approved intermediate-lesson-upgrade gold standard:
 *   1 Queue shapes       · Standard vs FIFO vs DLQ + bottom-routed connector + At a glance
 *   2 Inline vs Queue    · Live PrepFlow (autoPlay: true) with 3D cylindrical Queue pipe + 3 competing workers
 *   3 Visibility timeout · 6-stage lock conveyor (enqueue → lock 30 s → Worker A crash → expire → retry #2 → ACK)
 *   4 Retry & DLQ        · Visual Risk vs Fix SVGs (Retry+Backoff, Poison+DLQ, Scale-by-Age) + Rule of thumb
 *   5 Choose             · Bespoke visual decision picker (Standard, FIFO, DLQ, Direct call)
 *   6 Interview answer   · Reusable InterviewAnswerScene (whiteboard sketch, 30 s pitch, follow-ups, say/avoid)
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

export const messageQueuesLesson: Lesson = {
  slug: "message-queues-async-processing",
  title: "Message Queues",
  subtitle: "Keep requests fast and absorb spikes — competing workers, visibility timeouts, retries, and DLQs.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    { id: "api", label: "Checkout API", shape: "hex", color: "client", icon: "server", u: 0, v: 4, size: 1.0 },
    { id: "queue", label: "PDF Queue", sub: "FIFO jobs", shape: "topic", color: "lb", u: 7, v: 4, size: 1.08 },
    { id: "slow", label: "PDF Builder", sub: "blocks 3 s!", shape: "hex", color: "dns", icon: "server", u: 9, v: 4, size: 1.0 },
    { id: "w1", label: "Worker 1", shape: "hex", color: "server", icon: "server", u: 16, v: 0, size: 0.9 },
    { id: "w2", label: "Worker 2", shape: "hex", color: "server", icon: "server", u: 16, v: 4.5, size: 0.9 },
    { id: "w3", label: "Worker 3", shape: "hex", color: "server", icon: "server", u: 16, v: 9, size: 0.9 },
  ],
  links: [
    { a: "api", b: "slow" },
    { a: "api", b: "queue" },
    { a: "queue", b: "w1", branch: true },
    { a: "queue", b: "w2" },
    { a: "queue", b: "w3", branch: true },
  ],
  metricsSpec: [
    { id: "reply", label: "API reply", icon: "timer" },
    { id: "loss", label: "Work lost", icon: "alert" },
    { id: "scale", label: "Scale signal", icon: "activity" },
  ],
  learn: [
    "Tell a Standard Queue, FIFO Queue, and Dead-Letter Queue (DLQ) apart",
    "Explain how a queue turns a slow 3 s request into a fast 20 ms reply",
    "Trace visibility timeout: deliver, hide, worker crash, expire, redeliver, ACK",
    "Design safe retries with exponential backoff + jitter and poison-message DLQs",
    "Scale queue workers on oldest-message age instead of CPU alone",
  ],
  steps: [
    base({
      short: "Queue shapes",
      tag: "PROBLEM",
      title: "Three types of message queues you use daily",
      scene: {
        kind: "queue-shapes",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Queue patterns",
        moments: [
          {
            label: "Standard Queue",
            html: true,
            text:
              rpPill("Default choice · High scale", "info") +
              rpFlow("Job pushed", "1 worker grabs & finishes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>busy coffee shop ticket rack</b>. Baristas grab the next drink ticket as fast as they can—almost in order, super high speed.",
              ) +
              rpCard(
                "what",
                "What it is",
                "A high-scale job line (like <b>Amazon SQS Standard</b> or <b>RabbitMQ</b>). Each job goes to <b>one</b> worker—occasionally out of order or twice (<i>at-least-once</i>).",
              ) +
              rpCard("why", "When to use it", "Building PDFs, resizing photos, sending emails, or any background job that can handle retries safely."),
          },
          {
            label: "FIFO Queue",
            html: true,
            text:
              rpPill("Strict first-in, first-out", "warn") +
              rpFlow("Deposit #1 → Withdraw #2", "Exact sequence kept!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single-file bank teller line</b>. Whoever enters first is always served first—no jumping ahead.",
              ) +
              rpCard(
                "what",
                "What it is",
                "Guarantees jobs process in exact arrival order (per group ID) and automatically drops duplicate sends within a short window.",
              ) +
              rpCard("bad", "Trade-off", "Lower maximum speed per group than a Standard queue—only pay for strict order when you truly need it."),
          },
          {
            label: "Dead-Letter Queue (DLQ)",
            html: true,
            text:
              rpPill("Safety net for bad jobs", "bad") +
              rpFlow("3 failed tries", "Parked in DLQ + alert!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>lost-and-found bin for damaged parcels</b>. Instead of stopping the whole conveyor belt forever, broken parcels get set aside for a human to inspect.",
              ) +
              rpCard(
                "what",
                "What it is",
                "A side queue holding <i>poison messages</i> (corrupt JSON, deleted user IDs) that keep crashing workers after 3–5 attempts.",
              ) +
              rpCard("good", "Why interviewers ask for it", "Without a DLQ, one bad job either loops forever burning CPU or gets silently dropped!"),
          },
        ],
      },
      text: ["Pick a queue pattern to see how jobs are ordered, scaled, and kept safe."],
      learned: 1,
    }),
    base({
      short: "Inline vs Queue",
      tag: "TECHNIQUE",
      title: "Block the user for 3 s, or reply in 20 ms?",
      show: ["api", "queue", "slow", "w1", "w2", "w3"],
      autoPlay: true,
      promoteFocus: true,
      sectionLabel: "Sync vs Queued work",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Checkout Invoice: Inline Blocking vs Async Queue",
        subtitle: "Watch what happens to shoppers when a 3-second PDF build moves onto a queue.",
        chain: ["Shopper", "Checkout API", "202 Reply (20 ms)", "Queue Pipe", "3 Workers Finish PDF"],
        items: [
          { badge: "Inline", label: "User stares at a spinner for 3 full seconds", detail: "If 500 users click Buy at once, API threads fill up and checkout times out!", tone: "bad" },
          { badge: "Queue", label: "API drops job into Queue & replies in ~20 ms", detail: "Shopper immediately sees 'Order confirmed! Emailing invoice…' (HTTP 202 Accepted).", tone: "ok" },
          { badge: "Workers", label: "3 competing workers pull jobs in parallel", detail: "Each job goes to exactly ONE worker so nobody builds the same PDF twice.", tone: "info" },
          { badge: "Spike", label: "Traffic doubles? Queue absorbs the burst!", detail: "Jobs wait briefly in the queue pipe instead of crashing your API servers.", tone: "ok" },
        ],
      },
      flows: [{ from: "api", to: "slow", kind: "slow", count: 2, speed: 0.25, label: "waits 3 s!" }],
      badges: { api: { text: "spinner: 3,000 ms", tone: "bad" } },
      state: { queue: "ghost", w1: "ghost", w2: "ghost", w3: "ghost" },
      text: ["Toggle the 3 stages to watch Checkout drop from 3 s down to 20 ms."],
      learned: 2,
      focus: [
        {
          id: "inline",
          label: "1 · Inline (3 s wait)",
          title: "Inline Work: Blocks the User for 3 Seconds",
          html: true,
          view: {
            flows: [{ from: "api", to: "slow", kind: "slow", count: 2, speed: 0.25, label: "waits 3 s!" }],
            badges: { api: { text: "spinner: 3,000 ms", tone: "bad" } },
            state: { queue: "ghost", w1: "ghost", w2: "ghost", w3: "ghost" },
          },
          text:
            rpPill("Slow & fragile", "bad") +
            rpFlow("Checkout API", "Waits 3 s for PDF → Reply", "bad") +
            rpCard("bad", "What breaks under load", "If 200 shoppers check out during a sale, slow PDF builds hog every API thread and crash the whole site!"),
        },
        {
          id: "queued",
          label: "2 · Add Queue (20 ms)",
          title: "Message Queue: Fast 20 ms Reply + 3 Workers",
          html: true,
          view: {
            flows: [
              { from: "api", to: "queue", kind: "request", count: 2, speed: 0.48, label: "enqueue" },
              { from: "queue", to: "w1", kind: "request", count: 1, speed: 0.42 },
              { from: "queue", to: "w2", kind: "request", count: 1, speed: 0.42 },
              { from: "queue", to: "w3", kind: "request", count: 1, speed: 0.42 },
            ],
            badges: {
              api: { text: "202 in 20 ms ✓", tone: "good" },
              queue: { text: "1 job → 1 worker", tone: "good" },
            },
            state: { slow: "ghost", queue: "ok", w1: "ok", w2: "ok", w3: "ok" },
          },
          text:
            rpPill("Fast & decoupled", "ok") +
            rpFlow("Checkout API", "Queue → 20 ms reply!", "ok") +
            rpCard("good", "Competing consumers", "Three workers share the queue so each PDF job runs <b>once</b> in parallel while shoppers move on instantly."),
        },
        {
          id: "spike",
          label: "3 · Traffic spike!",
          title: "Flash Sale Spike: Queue Absorbs the Burst",
          html: true,
          view: {
            flows: [
              { from: "api", to: "queue", kind: "heavy", count: 3, speed: 0.55, label: "2× burst!" },
              { from: "queue", to: "w1", kind: "request", count: 1, speed: 0.38 },
              { from: "queue", to: "w2", kind: "request", count: 1, speed: 0.38 },
              { from: "queue", to: "w3", kind: "request", count: 1, speed: 0.38 },
            ],
            badges: {
              api: { text: "still 20 ms!", tone: "good" },
              queue: { text: "buffers surge", tone: "warn" },
            },
            state: { slow: "ghost", queue: "ok", w1: "ok", w2: "ok", w3: "ok" },
          },
          text:
            rpPill("Shock absorber", "warn") +
            rpFlow("2× traffic", "Buffers safely → drains smoothly", "ok") +
            rpCard("tip", "Why it matters", "Workers run at their own steady safe pace (<i>load leveling</i>). No database meltdowns during flash sales!"),
        },
      ],
    }),
    base({
      short: "Visibility timeout",
      tag: "TECHNIQUE",
      title: "What happens when a worker crashes mid-job?",
      scene: {
        kind: "queue-visibility",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Safe delivery lifecycle",
        moments: [
          {
            label: "Lifecycle 1: Enqueue msg-42 (Visible)",
            html: true,
            text:
              rpPill("Waiting in queue", "info") +
              rpFlow("App API", "Drops msg-42 inside queue") +
              rpCard("what", "What happens", "The job sits visible inside the queue waiting for the next free worker."),
          },
          {
            label: "Lifecycle 2: Worker A Claims & Locks It (30 s)",
            html: true,
            text:
              rpPill("Hidden for 30 s", "ok") +
              rpFlow("Worker A", "Claims msg-42 🔒") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a <b>library book out for 30 seconds</b>. Nobody else can borrow that exact copy while your timer runs.",
              ) +
              rpCard("why", "Rule of thumb", "Always set the visibility timeout <b>longer</b> than your job's normal runtime—otherwise another worker starts a duplicate while A is still busy!"),
          },
          {
            label: "Lifecycle 3: Worker A Crashes Before ACK!",
            html: true,
            text:
              rpPill("Job NOT lost!", "bad") +
              rpFlow("Worker A died ✕", "No ACK sent → still in queue", "warn") +
              rpCard("good", "Why delete only AFTER ACK?", "If the queue deleted msg-42 on pickup, a crash would lose the customer's invoice forever."),
          },
          {
            label: "Lifecycle 4: 30 s Timeout Expires → Reappears",
            html: true,
            text:
              rpPill("Unlocked!", "warn") +
              rpFlow("Timer hits 30 s", "msg-42 visible again", "warn") +
              rpCard("what", "Self-healing queue", "Because nobody confirmed completion within 30 s, the queue assumes Worker A died and puts msg-42 back on the shelf."),
          },
          {
            label: "Lifecycle 5: Worker B Runs Retry #2",
            html: true,
            text:
              rpPill("At-least-once delivery", "warn") +
              rpFlow("Worker B", "Delivery #2 · fresh 30 s lock") +
              rpCard("why", "Why idempotency matters", "If Worker A actually finished the work before crashing (lost ACK!), Worker B now sees msg-42 twice—always guard with an idempotency key!"),
          },
          {
            label: "Lifecycle 6: Worker B ACKs → Deleted ✓",
            html: true,
            text:
              rpPill("Done & removed ✓", "ok") +
              rpFlow("Finish work → ACK", "Deleted permanently", "ok") +
              rpCard("good", "Golden rule", "Finish the side effect FIRST, send ACK SECOND. Never ACK before the work succeeds."),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Visibility Timeout Lifecycle (Crash-Safe Job Handling)",
        subtitle: "Follow msg-42 when Worker A dies halfway through — zero lost work.",
        chain: ["Enqueue", "Lock 30 s (A)", "A Crashes", "30 s Expires", "Retry (B)", "ACK & Delete"],
        items: [
          { badge: "Lock", label: "Hide msg-42 while Worker A works", detail: "Prevents Worker B from grabbing the same job simultaneously.", tone: "info" },
          { badge: "Crash", label: "No ACK = message stays in queue", detail: "A dead worker can never lose an already-enqueued job.", tone: "bad" },
          { badge: "Expire", label: "After 30 s, msg-42 becomes visible again", detail: "Worker B picks it up as delivery #2 automatically.", tone: "warn" },
          { badge: "Finish", label: "ACK only AFTER work succeeds", detail: "Queue deletes msg-42 permanently once confirmed.", tone: "ok" },
        ],
      },
      text: ["Step through 1→6 or click Simulate Worker A crash to see crash recovery."],
      learned: 3,
    }),
    base({
      short: "Retry & DLQ",
      tag: "TECHNIQUE",
      title: "3 queue traps every interviewer checks",
      scene: {
        kind: "queue-dlq",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Reliability & scaling",
        moments: [
          {
            label: "Retry + Backoff: Don't Hammer Dead DBs",
            html: true,
            text:
              rpPill("Thundering herd fix", "warn") +
              rpFlow("Retry instantly", "Wait 1 s → 2 s → 4 s + jitter", "ok") +
              rpCard("tip", "Think of it like…", "Calling a busy friend again in <b>1 min, then 2 min, then 4 min</b>—instead of redialing 50 times in 1 second!"),
          },
          {
            label: "Poison & DLQ: Quarantine Bad Jobs",
            html: true,
            text:
              rpPill("maxReceiveCount = 3", "bad") +
              rpFlow("3 failures", "DLQ + Engineer Alert", "ok") +
              rpCard("what", "Why cap retries?", "Permanent bugs (like malformed JSON) fail forever—moving them to a DLQ keeps healthy jobs zooming through."),
          },
          {
            label: "Scale by Age: Watch the Oldest Message",
            html: true,
            text:
              rpPill("Real SLO metric", "ok") +
              rpFlow("Age > 30 s", "Add more workers", "ok") +
              rpCard("why", "Why CPU alone lies", "Workers stuck waiting on slow payment APIs show low CPU—<b>oldest-message age</b> catches the backlog instantly!"),
          },
        ],
      },
      text: ["Click each rule to see the failure flow and its production fix side by side."],
      learned: 4,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which queue setup fits your job?",
      scene: {
        kind: "queue-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right setup",
        moments: [
          {
            label: "Standard Queue: Generate PDF Invoice",
            html: true,
            text:
              rpPill("Standard Queue", "info") +
              rpFlow("Checkout API", "202 in 20 ms → PDF workers", "ok") +
              rpCard("good", "Why it fits", "High throughput, best-effort order is fine, and shoppers don't stare at a 3 s spinner."),
          },
          {
            label: "FIFO Queue: Bank Ledger Transfers",
            html: true,
            text:
              rpPill("FIFO Queue", "warn") +
              rpFlow("Account #99", "Deposit → Withdraw strictly", "ok") +
              rpCard("good", "Why it fits", "Exact sequence per account plus built-in deduplication prevents negative-balance glitches."),
          },
          {
            label: "DLQ + Alert: Bad Job Keeps Crashing",
            html: true,
            text:
              rpPill("DLQ Safety Net", "bad") +
              rpFlow("3 failed tries", "Quarantine + inspect & replay", "ok") +
              rpCard("good", "Why it fits", "Isolates poison messages so the main queue never stalls or drops data silently."),
          },
          {
            label: "Direct Call: Show Live Stock Count",
            html: true,
            text:
              rpPill("Direct Sync Call", "info") +
              rpFlow("Product page", "GET /stock → 7 now!", "ok") +
              rpCard("good", "Why it fits", "Queues are async—whenever the caller needs an answer RIGHT NOW, use a simple direct call."),
          },
        ],
      },
      text: ["Pick a scenario to see the right queue pattern and diagram preview."],
      learned: 5,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to answer this in an interview",
      scene: {
        kind: "interview-answer",
        fill: true,
        expand: true,
        moments: [
          {
            label: "Follow-up 1: Visibility timeout",
            text: "When a worker claims a job, the queue hides it for a timeout longer than job runtime. If the worker crashes before ACK, the timeout expires and another worker retries it automatically.",
          },
          {
            label: "Follow-up 2: Duplicates",
            text: "Queues guarantee at-least-once delivery. Workers MUST be idempotent using a unique idempotency/message ID so retried jobs never double-charge.",
          },
          {
            label: "Follow-up 3: Poison messages",
            text: "Retry transient blips with exponential backoff + jitter. Cap retries (maxReceiveCount = 3–5) and route permanently failing jobs to a monitored Dead-Letter Queue (DLQ).",
          },
          {
            label: "Follow-up 4: Scaling workers",
            text: "Never autoscale queue workers on CPU alone—scale on queue depth and especially oldest-message age so I/O-bound workers expand before SLAs slip.",
          },
        ],
        answer: {
          sketchTitle: "Sketch this reliable async worker architecture",
          sketch: [
            { label: "Checkout API", sub: "202 in 20 ms", tone: "client" },
            { label: "Queue", sub: "visibility lock", tone: "gw" },
            { label: "Worker Pool", sub: "idempotent", tone: "svc" },
            { label: "Backoff", sub: "1s → 2s → 4s", tone: "edge" },
            { label: "DLQ", sub: "alert & replay", tone: "data" },
          ],
          pitch:
            "I put slow, non-blocking work like PDF generation or emails onto a message queue so the API returns 202 in milliseconds and absorbs traffic spikes smoothly. Competing workers pull jobs one at a time using a visibility timeout longer than the job runtime—if a worker crashes before ACK, the job reappears safely for another worker. Because delivery is at-least-once, workers are idempotent. Transient errors retry with exponential backoff and jitter, poison messages move to a monitored DLQ after 3–5 failures, and I autoscale workers on oldest-message age rather than CPU alone.",
          keywords: ["visibility timeout", "at-least-once", "idempotent worker", "backoff + jitter", "DLQ", "oldest-message age"],
          followUps: [
            {
              tag: "Crash safety",
              q: "What if a worker crashes halfway through processing a message?",
              a: "Because the worker ACKed only AFTER finishing, the queue still holds the message. When the visibility timeout expires, it reappears and another worker picks it up automatically.",
            },
            {
              tag: "Reliability",
              q: "Why do queues rarely promise 'exactly-once' out of the box?",
              a: "If a worker finishes the work but its ACK is lost on the network, the queue must resend. You get an exactly-once effect via at-least-once delivery + idempotent workers.",
            },
            {
              tag: "Failures",
              q: "How do you handle a message that crashes workers every single time?",
              a: "Use exponential backoff + jitter for transient errors, cap retries (e.g. 3–5), and route the poison message to a Dead-Letter Queue (DLQ) with an alert so engineers can fix and replay it.",
            },
            {
              tag: "Scaling",
              q: "What metric should autoscale your background workers?",
              a: "Oldest-message age (and queue depth), NOT CPU alone. Workers waiting on slow external APIs have low CPU while the backlog grows dangerously.",
            },
          ],
          sayThis: [
            "Always pair 'at-least-once' with 'idempotent worker' and 'ACK after success'.",
            "Specify exponential backoff + jitter AND a monitored DLQ after maxReceiveCount.",
            "Call out oldest-message age as the real autoscaling signal for queue workers.",
          ],
          avoidThis: [
            "ACKing/deleting a message as soon as the worker receives it (loses jobs on crash!).",
            "Setting visibility timeout shorter than job duration (triggers duplicate runs!).",
            "Retrying failed jobs immediately in a tight loop (causes a thundering herd).",
          ],
        },
      },
      text: ["Cover visibility timeout, ACK-after-work, backoff + jitter, DLQ, and scaling by age."],
      learned: 5,
    }),
  ],
};
