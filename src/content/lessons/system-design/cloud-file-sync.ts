import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design Cloud Storage (Dropbox / Google Drive) — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke scene moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Edit on Laptop, Sync Tiny Change, Ready on Phone (zero jargon!)
 *   2 Core Design         · Delta Block Sync (Bandwidth) vs Change Notify (All Devices)
 *   3 Scope & Sizing      · Scope, 50M DAU & QPS, 4 MB Chunk Math, Storage (PB Scale), Metadata DB Size, Bandwidth Savings
 *   4 System Diagram      · Interactive isometric flow — why each box exists & its trade-off / drawback
 *   5 Full Architecture   · Watch & Chunk, Hash & Dedup, Upload Chunks, ACID Metadata, Notify Devices, Delta Download
 *   6 Trade-offs & Scale  · Fixed vs Rolling Chunk, Long-Poll vs WebSocket, Conflict Resolution, Cold Tier & Dedup
 *   7 Scenarios           · Solo Multi-Device Sync, Shared Team Folder, Huge Video & Design Files, Offline Travel & Mobile
 *   8 Interview           · Full flow, Q1 · Tiny Edit Cost, Q2 · Offline Conflict, Q3 · Fast Sync Alert, Q4 · Save Storage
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

export const cloudFileSyncLesson: Lesson = {
  slug: "cloud-file-sync",
  title: "Design Cloud Storage (Dropbox / Google Drive)",
  subtitle:
    "Design a cloud file sync service like Dropbox or Google Drive: split files into 4 MB (megabytes) chunks with SHA-256 (Secure Hash Algorithm 256-bit) deduplication, keep file trees consistent in an ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) metadata DB (Database), and notify every device in seconds.",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "laptop", label: "Laptop", sub: "edits file", shape: "laptop", color: "client", u: 0, v: 1, size: 0.92 },
    { id: "phone", label: "Phone", sub: "syncs file", shape: "phone", color: "client", u: 0, v: 8, size: 0.92 },
    { id: "lb", label: "Load\nBalancer", sub: "TLS + route", shape: "hex", color: "lb", icon: "route", u: 5, v: 4.5, size: 0.92 },
    { id: "sync", label: "Sync\nService", sub: "file versions", shape: "hex", color: "server", icon: "rotate", u: 10, v: 1, size: 0.94 },
    { id: "block", label: "Block\nService", sub: "4 MB chunks", shape: "hex", color: "dns", icon: "layers", u: 10, v: 8, size: 0.94 },
    { id: "meta", label: "Metadata\nDB", sub: "ACID SQL", shape: "cyl", color: "db", icon: "db", u: 16, v: 1, size: 0.84 },
    { id: "s3", label: "Object\nStore", sub: "S3 chunks", shape: "cyl", color: "cdn", icon: "cloud", u: 16, v: 8, size: 0.84 },
    { id: "queue", label: "Change\nQueue", sub: "async events", shape: "hex", color: "cache", icon: "split", u: 10, v: -4.5, size: 0.88 },
    { id: "notify", label: "Notify\nService", sub: "long-poll", shape: "hex", color: "cdn", icon: "globe", u: 5, v: -4.5, size: 0.88 },
  ],
  links: [
    { a: "laptop", b: "lb", via: [[5, 1]] },
    { a: "phone", b: "lb", via: [[5, 8]] },
    { a: "lb", b: "sync", via: [[7.5, 4.5], [7.5, 1]] },
    { a: "lb", b: "block", via: [[7.5, 4.5], [7.5, 8]] },
    { a: "sync", b: "meta" },
    { a: "block", b: "s3" },
    { a: "sync", b: "queue", dash: true },
    { a: "queue", b: "notify", dash: true },
    { a: "notify", b: "lb", dash: true },
    { a: "notify", b: "laptop", dash: true, via: [[0, -4.5]] },
  ],
  metricsSpec: [],
  learn: [
    "Split files into 4 MB (megabytes) chunks and upload only changed blocks (delta sync) instead of re-uploading entire files",
    "Hash every chunk with SHA-256 (Secure Hash Algorithm 256-bit) to skip duplicate uploads and save petabytes of object storage",
    "Separate fast, strongly consistent ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) metadata from raw chunk storage",
    "Push instant file-change alerts to every linked device using a message queue plus HTTP (Hypertext Transfer Protocol) long-polling",
    "Handle offline edit conflicts cleanly with conflict copies, version history, and cold-storage tiering in senior interviews",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what cloud file sync does for everyday people",
      scene: {
        kind: "drv-intro",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "What Is It?",
        moments: [
          {
            label: "1 · The Pain",
            html: true,
            text:
              rpPill("Problem first · End-user view", "bad") +
              rpFlow("Edit slides.pdf on laptop", "Email yourself final_v2_REAL.pdf again!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Mailing yourself a <b>printed 100-page binder</b> every time you fix one spelling mistake on page 4 — slow, messy, and you never know which copy is the newest!",
              ) +
              rpCard(
                "what",
                "Why people need Cloud Storage",
                "Without cloud sync, your latest presentation stays trapped on your laptop at home. You end up juggling USB sticks, emailing huge attachments to yourself, and waiting minutes every time you change a single word. Press <b>Next</b> to see how cloud sync fixes this!",
              ),
          },
          {
            label: "2 · Edit on Laptop",
            html: true,
            text:
              rpPill("User action · Just press Save", "info") +
              rpFlow("Fix 1 slide in 100-page deck", "Sync app notices the save automatically", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping an updated page into a <b>magic shared notebook on your desk</b> — a quiet helper spots the fresh ink right away without you clicking a single upload button!",
              ) +
              rpCard(
                "what",
                "What happens when you edit locally",
                "You open your slide deck on your laptop, fix one typo on page 12, and press <b>Save</b>. You do not open a browser or pick a folder to upload — the sync folder watches your files silently in the background.",
              ),
          },
          {
            label: "3 · Sync Tiny Change",
            html: true,
            text:
              rpPill("Smart shortcut · Send only the edit", "ok") +
              rpFlow("100-page file · 1 page edited", "Uploads only the 1 changed piece (~2 sec!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Replacing <b>only page 12 in a loose-leaf binder</b> instead of photocopying and mailing all 100 pages from scratch!",
              ) +
              rpCard(
                "what",
                "Why it finishes in 2 seconds instead of 2 minutes",
                "Rather than sending the whole giant file over Wi-Fi again, the app splits the file into small equal pieces, sees that 99 pieces are unchanged, and sends <b>only the 1 updated piece</b> to the cloud.",
              ),
          },
          {
            label: "4 · Ready on Phone",
            html: true,
            text:
              rpPill("End payoff · Every device matches", "warn") +
              rpFlow("Cloud notifies your phone", "Phone pulls tiny piece · Latest deck ready!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>magic pair of twin notebooks</b>: write a sentence in the notebook on your desk, and two seconds later the exact same sentence appears in the pocket notebook in your hand!",
              ) +
              rpCard(
                "what",
                "How everyday apps deliver this magic",
                "Your phone gets a quick nudge, downloads just that tiny changed piece, and your updated deck is ready to present on the train. Real apps like <b>Dropbox</b>, <b>Google Drive</b>, <b>OneDrive</b>, and <b>iCloud Drive</b> all work this exact way.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how cloud storage keeps your laptop and phone in sync before diving into system design."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two jobs every cloud storage system must nail: Delta Sync & Change Notify",
      scene: {
        kind: "drv-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Delta Block Sync (Bandwidth)",
            html: true,
            text:
              rpPill("Core job 1 · Save bandwidth & storage", "ok") +
              rpFlow("100 MB file → 25 × 4 MB chunks", "1 chunk edited → upload 4 MB (96% saved!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Repairing a <b>LEGO castle by swapping out just the 1 broken brick</b> instead of smashing the whole castle and shipping a brand-new box from the factory!",
              ) +
              rpCard(
                "what",
                "What Delta Block Sync does",
                "Every file is sliced into fixed <b>4 MB (megabytes)</b> chunks (blocks), and each chunk gets a unique digital fingerprint using <b>SHA-256 (Secure Hash Algorithm 256-bit)</b>. When you edit a 100 <b>MB (megabytes)</b> deck, the client hashes its chunks, sees that 24 fingerprints already exist in the cloud, and uploads <b>only the 1 new chunk</b>.",
              ) +
              rpCard(
                "good",
                "Double win: speed + deduplication",
                "Not only does a tiny edit finish up to <b>25× faster</b> and resume cleanly if Wi-Fi drops, but if two teammates upload the exact same PDF, the cloud stores its chunks <b>only once</b>.",
              ),
          },
          {
            label: "2 · Change Notify (All Devices)",
            html: true,
            text:
              rpPill("Core job 2 · Instant cross-device sync", "info") +
              rpFlow("Metadata committed → Queue → Notify", "Phone & tablet wake up & fetch delta (< 2 s)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant pager buzzer</b>: instead of walking up to the kitchen counter every 5 seconds asking “is my food ready?”, your phone relaxes quietly until the server buzzes it the instant a file changes!",
              ) +
              rpCard(
                "what",
                "What Change Notify does",
                "Once your laptop finishes uploading the new chunk and commits the new file version to the <b>Metadata DB (Database)</b>, the Sync Service drops a change event onto a queue. The Notification Service wakes up your phone and tablet over <b>HTTP (Hypertext Transfer Protocol)</b> long-polling so they pull <b>only the missing 4 MB (megabytes) chunk</b>.",
              ) +
              rpCard(
                "why",
                "Why we separate Data Plane from Control Plane",
                "Heavy raw file bytes flow through the <b>Block Service → Object Store</b>, while tiny file names, folders, and version lists flow through the <b>Sync Service → Metadata DB (Database)</b>. Keeping heavy bytes off the metadata path keeps sync alerts fast under load.",
              ),
          },
        ],
      },
      text: ["Compare Delta Block Sync and Change Notify — the two pillars that make Dropbox and Google Drive fast and scalable."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size users, chunks, petabyte storage, metadata DB, and bandwidth savings",
      scene: {
        kind: "drv-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope & Sizing",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("In scope: Upload, Download, Auto-Sync, Versions", "Target: High durability (99.999999999%) · < 2 s alert", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing whether you are building a <b>safe deposit vault for files</b> or a <b>live collaborative whiteboard</b> before ordering concrete — both are great, but they need very different machinery!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> upload and download large files, automatic multi-device sync, file version history, offline edits with conflict handling, and shared folders.<br/><b>Out of scope for MVP (Minimum Viable Product):</b> real-time character-by-character co-editing like Google Docs (that uses operational transforms / <b>CRDTs (Conflict-free Replicated Data Types)</b>).<br/><b>Non-functional SLA (Service Level Agreement):</b> never lose a saved file (11 nines durability), fast delta sync, and sync notifications under <b>2 seconds</b> at <b>p99 (99th percentile)</b>.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this boundary",
                "Separating <i>file sync</i> (Dropbox/Drive) from <i>live text co-editing</i> (Google Docs) prevents your 45-minute interview from getting derailed.",
              ),
          },
          {
            label: "2 · 50M DAU & QPS",
            html: true,
            text:
              rpPill("Traffic math · Sync & chunk QPS", "warn") +
              rpFlow("50M DAU × 2 edits/day = 100M/day", "~1,150 avg QPS · ~3,500 peak QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting <b>how many delivery trucks pull up to a postal hub every second</b> so you build enough loading bays for the 9 AM rush hour — not just the midnight average!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "Assume <b>500M total users</b> and <b>50M DAU (Daily Active Users)</b>, with each active user averaging 2 file uploads or edits per day:<br/>• <b>Daily file syncs:</b> 50M × 2 = <b>100M file updates/day</b>.<br/>• <b>Average metadata QPS (Queries Per Second):</b> 100M ÷ 86,400 s ≈ <b>1,150 QPS</b>.<br/>• <b>Peak metadata QPS (3×):</b> plan for <b>~3,500 QPS</b> (and ~10,000 chunk upload/download <b>QPS</b> when large files split into multiple blocks).",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "Metadata writes need fast, sharded <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> storage, while heavy file bytes must bypass the metadata servers completely.",
              ),
          },
          {
            label: "3 · 4 MB Chunk Math",
            html: true,
            text:
              rpPill("Chunk size sweet spot · 4 MB", "ok") +
              rpFlow("100 MB file ÷ 4 MB = 25 chunks", "Too small = DB bloat · Too big = slow delta", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Packing a house move into <b>medium-sized moving boxes</b>: tiny shoeboxes mean 5,000 labels to track, while one giant crate will not fit through the doorway!",
              ) +
              rpCard(
                "what",
                "Why 4 MB (megabytes) is the classic industry chunk size",
                "• <b>If chunks are too tiny (e.g., 4 KB):</b> a 100 <b>MB (megabytes)</b> file creates 25,000 metadata rows, bloating the <b>Metadata DB (Database)</b> and adding thousands of network round-trips.<br/>• <b>If chunks are too huge (e.g., 100 MB):</b> fixing one typo forces a 100 <b>MB (megabytes)</b> re-upload, and a Wi-Fi blip restarts the whole transfer.<br/>• <b>At 4 MB (megabytes):</b> a 100 <b>MB (megabytes)</b> file has just 25 chunks — tiny metadata overhead, fast parallel uploads, and instant retry on failure.",
              ) +
              rpCard(
                "why",
                "Real-world reference",
                "Dropbox famously standardized on <b>4 MB (megabytes)</b> blocks (and compresses chunks before encrypting and uploading).",
              ),
          },
          {
            label: "4 · Storage (PB Scale)",
            html: true,
            text:
              rpPill("Petabyte object storage sizing", "info") +
              rpFlow("50M DAU × 20 GB avg = 1,000 PB raw", "Object Store + SHA-256 Dedup (~30% saved)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Estimating how many <b>massive cargo warehouses</b> you need for 50 million households — and realizing you save a third of the space by storing only one master copy of identical movie files!",
              ) +
              rpCard(
                "what",
                "Sizing raw chunk storage in PB (petabytes)",
                "• <b>Active storage footprint:</b> 50M <b>DAU (Daily Active Users)</b> storing an average of 20 <b>GB (gigabytes)</b> each = 1,000,000,000 <b>GB (gigabytes)</b> = <b>1,000 PB (petabytes)</b> (~1 exabyte) of raw file data.<br/>• <b>Daily new data:</b> 100M updates/day × ~5 <b>MB (megabytes)</b> avg delta ≈ <b>500 TB (terabytes)</b> of fresh chunks every single day.<br/>• <b>Why Object Storage:</b> petabyte-scale blobs belong in durable object storage (like Amazon S3) with erasure coding across zones — never inside a relational <b>DB (Database)</b>!",
              ) +
              rpCard(
                "good",
                "Deduplication & cold tier savings",
                "Hashing chunks with <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> removes duplicate copies, and moving untouched files to cold archive storage slashes bills by 5×.",
              ),
          },
          {
            label: "5 · Metadata DB Size",
            html: true,
            text:
              rpPill("Relational metadata footprint", "info") +
              rpFlow("100B file rows × 500 B = 50 TB", "Sharded ACID SQL + Hot RAM Cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>slim library card catalog</b> at the front desk while storing the heavy books in a warehouse — the catalog is 20,000× smaller than the books, so lookups stay lightning fast!",
              ) +
              rpCard(
                "what",
                "Sizing the Metadata DB (Database) in TB (terabytes)",
                "• <b>File & version rows:</b> 500M users × 200 files = 100 billion rows × ~500 bytes (path, owner, version, chunk hash list) ≈ <b>50 TB (terabytes)</b>.<br/>• <b>Why ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language):</b> renaming folders, checking permissions, and committing a new file version must be atomic — no half-updated folder trees!<br/>• <b>Scaling 50 TB (terabytes):</b> shard by <code>user_id</code> (or <code>namespace_id</code> for shared folders) and cache hot metadata in <b>RAM (Random Access Memory)</b> (~100 <b>GB (gigabytes)</b> Redis cluster) for sub-10 <b>ms (milliseconds)</b> reads.",
              ) +
              rpCard(
                "why",
                "Why shard by namespace_id",
                "Putting every file in a user's folder tree on the same shard makes listing folders and moving files a fast single-shard transaction.",
              ),
          },
          {
            label: "6 · Bandwidth Savings",
            html: true,
            text:
              rpPill("Delta sync payoff · 96% saved", "ok") +
              rpFlow("Full upload: 100 MB × 100M edits = 10 PB/day", "Delta upload: 4 MB chunk = 400 TB/day (25× less!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Shipping a <b>1-page errata slip in an envelope</b> instead of mailing a 25-pound encyclopedia every time you correct a typo!",
              ) +
              rpCard(
                "what",
                "Why chunking makes the entire business affordable",
                "Suppose a user edits one slide inside a 100 <b>MB (megabytes)</b> deck:<br/>• <b>Naive whole-file upload:</b> sends 100 <b>MB (megabytes)</b> up + 100 <b>MB (megabytes)</b> down to 3 devices = <b>400 MB (megabytes)</b> burned.<br/>• <b>Delta 4 MB (megabytes) sync:</b> sends 1 changed chunk (4 <b>MB (megabytes)</b>) up + 4 <b>MB (megabytes)</b> down = <b>16 MB (megabytes)</b> total — a <b>96% bandwidth reduction</b> and near-instant user experience.",
              ) +
              rpCard(
                "good",
                "Extra win for mobile users",
                "Phones on flaky cellular connections resume at the exact failed 4 <b>MB (megabytes)</b> chunk instead of restarting a 100 <b>MB (megabytes)</b> upload from 0%.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 50M DAU sizing to 4 MB delta chunks & sharded metadata",
        subtitle: "How traffic, petabyte blobs, and 50 TB metadata lock in the two-plane architecture",
        chain: [
          "50M DAU (~3.5K peak QPS)",
          "4 MB Chunks + SHA-256",
          "1,000 PB Object Store",
          "50 TB Sharded SQL DB",
          "96% Bandwidth Saved",
        ],
        items: [
          {
            badge: "QPS",
            label: "100M edits/day (~1,150 avg · ~3,500 peak QPS)",
            detail: "Metadata traffic stays small and structured while heavy file bytes go straight to object storage.",
            tone: "warn",
          },
          {
            badge: "Chunks",
            label: "4 MB (megabytes) blocks + SHA-256 hashes",
            detail: "Balances tiny metadata rows against fast delta uploads, instant Wi-Fi resume, and deduplication.",
            tone: "ok",
          },
          {
            badge: "Blobs",
            label: "1,000 PB (petabytes) in Object Store",
            detail: "Immutable chunks stored in S3-style object storage with 11 nines durability and cold-tier savings.",
            tone: "info",
          },
          {
            badge: "Meta DB",
            label: "50 TB (terabytes) ACID SQL Metadata",
            detail: "Sharded by user/namespace ID with Redis RAM caching so folder trees stay strongly consistent.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size 50M DAU, 4 MB chunks, petabyte object storage, 50 TB metadata, and 96% delta bandwidth savings."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every component exists & what breaks without it",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["laptop", "phone", "lb", "sync", "block", "meta", "s3", "queue", "notify"],
      flows: [
        { from: "laptop", to: "lb", kind: "request", count: 2, speed: 0.52, label: "4 MB delta" },
        { from: "lb", to: "block", kind: "heavy", count: 2, speed: 0.48, label: "chunk" },
        { from: "block", to: "s3", kind: "heavy", count: 2, speed: 0.46, label: "save blob" },
        { from: "lb", to: "sync", kind: "request", count: 2, speed: 0.54, label: "commit v2" },
        { from: "sync", to: "meta", kind: "lookup", count: 2, speed: 0.52, label: "ACID SQL" },
        { from: "sync", to: "queue", kind: "health", count: 2, speed: 0.44, label: "event" },
        { from: "queue", to: "notify", kind: "health", count: 2, speed: 0.44, label: "fan-out" },
        { from: "notify", to: "lb", kind: "response", count: 2, speed: 0.5, label: "push" },
        { from: "lb", to: "phone", kind: "response", count: 2, speed: 0.52, label: "sync v2" },
      ],
      captions: {
        meta: "50 TB sharded SQL",
        s3: "1,000 PB chunks",
      },
      explains: "meta",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Cloud Storage Architecture — Control Plane & Data Plane",
          html: true,
          view: {
            explains: "meta",
            show: ["laptop", "phone", "lb", "sync", "block", "meta", "s3", "queue", "notify"],
            flows: [
              { from: "laptop", to: "lb", kind: "request", count: 2, speed: 0.52, label: "4 MB delta" },
              { from: "lb", to: "block", kind: "heavy", count: 2, speed: 0.48, label: "chunk" },
              { from: "block", to: "s3", kind: "heavy", count: 2, speed: 0.46, label: "save blob" },
              { from: "lb", to: "sync", kind: "request", count: 2, speed: 0.54, label: "commit v2" },
              { from: "sync", to: "meta", kind: "lookup", count: 2, speed: 0.52, label: "ACID SQL" },
              { from: "sync", to: "queue", kind: "health", count: 2, speed: 0.44, label: "event" },
              { from: "queue", to: "notify", kind: "health", count: 2, speed: 0.44, label: "fan-out" },
              { from: "notify", to: "lb", kind: "response", count: 2, speed: 0.5, label: "push" },
              { from: "lb", to: "phone", kind: "response", count: 2, speed: 0.52, label: "sync v2" },
            ],
            captions: {
              meta: "50 TB sharded SQL",
              s3: "1,000 PB chunks",
            },
          },
          text:
            rpPill("Live Blueprint · Two-Plane Sync", "info") +
            rpFlow("Laptop → LB → Block/Sync → S3 + Meta DB", "Queue → Notify → Phone pulls 4 MB delta", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>two-lane shipping warehouse</b>: heavy cardboard boxes (<b>Block Service → Object Store</b>) ride the freight conveyor, while slim shipping manifests (<b>Sync Service → Metadata DB</b>) go through the front office and trigger a <b>Queue → Notify</b> pager to every branch!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each service one by one. For every box, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it introduces.",
            ),
        },
        {
          id: "sync",
          label: "2 · Sync Svc",
          title: "Sync Service — File Versions, Folder Trees & Conflict Checks",
          html: true,
          view: {
            explains: "sync",
            show: ["laptop", "lb", "sync", "meta", "queue"],
            flows: [
              { from: "laptop", to: "lb", kind: "request", count: 2, speed: 0.54, label: "POST /commit" },
              { from: "lb", to: "sync", kind: "request", count: 2, speed: 0.54, label: "check v1→v2" },
              { from: "sync", to: "meta", kind: "lookup", count: 2, speed: 0.52, label: "ACID write" },
              { from: "sync", to: "queue", kind: "health", count: 2, speed: 0.45, label: "emit change" },
            ],
            captions: {
              sync: "stateless API",
            },
          },
          text:
            rpPill("Control Plane · File Metadata API", "info") +
            rpFlow("Client sends chunk hash list + base version", "Sync verifies version → commits v2 → queues alert", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>library front-desk clerk</b> who never carries heavy book crates — they only check which book edition you edited, update the master index card, and ring the bell for other branches!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Sync Service",
              "The stateless <b>Sync Service</b> exposes the metadata <b>API (Application Programming Interface)</b>: checking which <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> hashes already exist, validating permissions, checking optimistic version numbers to catch offline conflicts, committing the new file version to the <b>Metadata DB (Database)</b>, and publishing a change event.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Keeping Sync separate from Block uploads means every file save is a <b>two-phase flow</b> (upload chunks first, then commit metadata) — so if a client crashes mid-upload, unreferenced chunks must be cleaned up later by garbage collection.",
            ),
        },
        {
          id: "block",
          label: "3 · Block Svc",
          title: "Block Service — Splitting, Hashing, Encrypting & Streaming Chunks",
          html: true,
          view: {
            explains: "block",
            show: ["laptop", "lb", "block", "s3"],
            flows: [
              { from: "laptop", to: "lb", kind: "heavy", count: 2, speed: 0.48, label: "4 MB chunk" },
              { from: "lb", to: "block", kind: "heavy", count: 2, speed: 0.48, label: "verify hash" },
              { from: "block", to: "s3", kind: "heavy", count: 2, speed: 0.46, label: "PUT blob" },
            ],
            captions: {
              block: "4 MB · SHA-256",
            },
          },
          text:
            rpPill("Data Plane · Heavy File Bytes", "warn") +
            rpFlow("Client uploads missing 4 MB chunk", "Block Svc verifies SHA-256 → stores in Object Store", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>cargo loading dock with a barcode scanner</b>: it weighs and scans each 4-pound box, wraps it securely, and slides it straight onto the warehouse shelf without clogging the office hallway!",
            ) +
            rpCard(
              "what",
              "Why we isolated the Block Service",
              "Streaming gigabytes of file chunks is bandwidth-heavy and long-running. Isolating the <b>Block Service</b> (or issuing signed direct-to-S3 upload URLs) keeps heavy byte transfers from starving fast metadata <b>API (Application Programming Interface)</b> requests — and verifies each chunk's <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> hash before saving.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Running a separate fleet for chunk traffic adds operational overhead, and if a client uploads chunks without ever calling <code>commit</code>, orphaned chunks waste storage until a background sweeper removes them.",
            ),
        },
        {
          id: "meta",
          label: "4 · Meta DB",
          title: "Metadata DB — Strongly Consistent Folder Trees & Versions",
          html: true,
          view: {
            explains: "meta",
            show: ["sync", "meta"],
            flows: [
              { from: "sync", to: "meta", kind: "lookup", count: 2, speed: 0.52, label: "UPDATE version" },
              { from: "meta", to: "sync", kind: "response", count: 2, speed: 0.52, label: "committed v2" },
            ],
            captions: {
              meta: "ACID SQL · sharded",
            },
          },
          text:
            rpPill("Source of Truth · ACID SQL", "ok") +
            rpFlow("users · files · versions · chunk_map", "Atomic commits · Zero corrupt folder trees", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>bank's master ledger book</b>: moving a folder or updating a file from version 1 to version 2 must succeed completely or roll back cleanly — half-written records are never allowed!",
            ) +
            rpCard(
              "what",
              "Why we use an ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) Metadata DB",
              "Every user expects strict consistency: if you rename a folder or delete a file on your laptop, you should never see a broken path or a missing chunk pointer. Sharding a relational <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> (like PostgreSQL or MySQL) by <code>namespace_id</code> gives us atomic transactions at <b>50 TB (terabytes)</b> scale.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Relational shards are harder to rebalance than key-value stores and cannot hold petabytes of raw video — which is why raw file bytes live in the <b>Object Store</b> and hot metadata is cached in <b>RAM (Random Access Memory)</b>.",
            ),
        },
        {
          id: "s3",
          label: "5 · Object Store",
          title: "Object Store (S3) — Durable, Immutable Petabyte Chunk Storage",
          html: true,
          view: {
            explains: "s3",
            show: ["block", "s3"],
            flows: [
              { from: "block", to: "s3", kind: "heavy", count: 2, speed: 0.46, label: "PUT /sha256" },
              { from: "s3", to: "block", kind: "response", count: 1, speed: 0.46, label: "200 OK" },
            ],
            captions: {
              s3: "immutable · 11 nines",
            },
          },
          text:
            rpPill("Blob Storage · Content-Addressed", "ok") +
            rpFlow("Key = SHA-256 hash of 4 MB chunk", "Write-once immutable · Replicated across zones", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>fireproof self-storage facility with 3 copies in different cities</b>: once a sealed box is labeled with its fingerprint and stored, nobody ever edits it in place — edits just store a brand-new box!",
            ) +
            rpCard(
              "what",
              "Why immutable Object Storage wins for file chunks",
              "Storing <b>1,000 PB (petabytes)</b> of chunks keyed by their <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> hash gives us three huge wins: <b>11 nines durability</b> via erasure coding, effortless <b>version history</b> (old versions still point to old chunks), and automatic <b>deduplication</b> because identical chunks share the exact same key.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Object stores have higher first-byte latency (~20–80 <b>ms (milliseconds)</b>) than local disk and do not support in-place byte edits — so even a 1-byte edit writes a fresh 4 <b>MB (megabytes)</b> object.",
            ),
        },
        {
          id: "queue",
          label: "6 · Queue",
          title: "Change Queue — Decoupling Metadata Commits from Device Alerts",
          html: true,
          view: {
            explains: "queue",
            show: ["sync", "queue", "notify"],
            flows: [
              { from: "sync", to: "queue", kind: "health", count: 2, speed: 0.48, label: "file_v2 event" },
              { from: "queue", to: "notify", kind: "health", count: 2, speed: 0.48, label: "deliver" },
            ],
            captions: {
              queue: "Kafka / SQS buffer",
            },
          },
          text:
            rpPill("Async Backbone · Fan-Out Buffer", "info") +
            rpFlow("Sync commits v2 → enqueue change", "Notify workers consume without slowing writes", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>mailroom outbox tray</b>: the front-desk clerk drops a change slip into the tray and immediately helps the next customer, while couriers pick up slips and alert every linked device!",
            ) +
            rpCard(
              "what",
              "Why we put a Change Queue between Sync and Notify",
              "If a shared team folder has 200 members (600 devices), notifying all of them synchronously inside the <code>POST /commit</code> request would stall the uploader and fail if one notification node hiccuped. An async queue (like Kafka) absorbs bursty team edits and guarantees at-least-once delivery.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds a tiny queueing delay (tens of <b>ms (milliseconds)</b>) and requires <b>idempotent consumers</b> (using version cursors) so duplicate queue deliveries never confuse a client.",
            ),
        },
        {
          id: "notify",
          label: "7 · Notify",
          title: "Notification Service — Waking Up Linked Devices in Under 2 Seconds",
          html: true,
          view: {
            explains: "notify",
            show: ["queue", "notify", "lb", "phone"],
            flows: [
              { from: "queue", to: "notify", kind: "health", count: 2, speed: 0.45, label: "user_42 changed" },
              { from: "notify", to: "lb", kind: "response", count: 2, speed: 0.5, label: "long-poll reply" },
              { from: "lb", to: "phone", kind: "response", count: 2, speed: 0.52, label: "pull delta!" },
            ],
            captions: {
              notify: "HTTP long-poll",
            },
          },
          text:
            rpPill("Real-Time Wakeup · Low Battery Cost", "ok") +
            rpFlow("Phone holds open HTTP long-poll", "Change arrives → instant reply → phone syncs delta", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Calling a <b>friend and staying quietly on hold</b> until they shout “the package arrived!” — instead of hanging up and redialing every 2 seconds all day long!",
            ) +
            rpCard(
              "what",
              "Why Notification Service uses HTTP (Hypertext Transfer Protocol) Long-Polling",
              "Unlike chat apps that need constant two-way typing streams, cloud storage only needs occasional <b>one-way “something changed!” nudges</b>. Holding an open <b>HTTP (Hypertext Transfer Protocol)</b> long-poll connection (with a 60-second <b>TTL (Time To Live)</b> timeout) works cleanly through corporate firewalls, wakes up devices in under <b>2 seconds</b>, and saves phone battery.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Millions of idle open connections consume server <b>RAM (Random Access Memory)</b> and file descriptors — so Notification servers are tuned with event-driven I/O and kept strictly stateless (holding only active connection maps) to avoid any <b>SPOF (Single Point of Failure)</b>.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Cloud Storage system diagram",
        subtitle: "How the Data Plane (chunks) and Control Plane (metadata + notifications) work together",
        chain: [
          "Laptop / Phone",
          "Load Balancer (TLS)",
          "Block Svc → Object Store",
          "Sync Svc → Meta DB",
          "Change Queue",
          "Notify Svc → Devices",
        ],
        items: [
          {
            badge: "Data",
            label: "Block Service → Object Store (1,000 PB)",
            detail: "Streams 4 MB chunks, verifies SHA-256 hashes, deduplicates, and stores immutable blobs.",
            tone: "warn",
          },
          {
            badge: "Control",
            label: "Sync Service → Sharded ACID SQL Metadata DB",
            detail: "Tracks folder trees, permissions, and version numbers atomically across 50 TB of metadata.",
            tone: "info",
          },
          {
            badge: "Async",
            label: "Change Queue (Kafka / SQS)",
            detail: "Decouples metadata commits from large shared-folder fan-out so uploads return immediately.",
            tone: "ok",
          },
          {
            badge: "Push",
            label: "Notification Service (HTTP Long-Polling)",
            detail: "Wakes every linked device in under 2 seconds so clients pull only the changed 4 MB delta.",
            tone: "ok",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Walk through a file edit end to end — from laptop save to phone sync",
      scene: {
        kind: "drv-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Watch & Chunk",
            html: true,
            text:
              rpPill("Stage 1 · Client-side watcher", "info") +
              rpFlow("OS file event → Chunker slices 4 MB blocks", "Local SQLite index spots changed blocks", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>sharp-eyed librarian watching the return slot</b>: the second you drop an edited binder back in, they flip straight to the single page with fresh ink instead of re-reading the whole book!",
              ) +
              rpCard(
                "what",
                "What runs inside the desktop client first",
                "The local sync agent uses an operating-system file watcher (FSEvents on macOS, inotify on Linux) to detect saves immediately. Its <b>Chunker</b> splits the modified file into <b>4 MB (megabytes)</b> blocks and compares them against a tiny local <b>SQLite</b> database storing the previous synced state.",
              ) +
              rpCard(
                "good",
                "Why client-side chunking is essential",
                "Doing the splitting and diffing on the user's laptop means unchanged chunks <b>never leave the device</b>, saving both user upload bandwidth and server compute.",
              ),
          },
          {
            label: "2 · Hash & Dedup",
            html: true,
            text:
              rpPill("Stage 2 · SHA-256 fingerprint check", "ok") +
              rpFlow("Compute SHA-256 per chunk → ask Sync API", "24/25 chunks exist → only 1 missing!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Texting a <b>list of book ISBN numbers to a warehouse</b> before shipping boxes: the warehouse replies “we already have 24 of those — only send box #12!”",
              ) +
              rpCard(
                "what",
                "How SHA-256 (Secure Hash Algorithm 256-bit) deduplication works",
                "The client computes the <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> hash of each modified 4 <b>MB (megabytes)</b> block and sends only the tiny hash list (a few kilobytes) to the <b>Sync Service</b> <b>API (Application Programming Interface)</b>. The server checks which hashes already exist in storage and returns the short list of missing chunks.",
              ) +
              rpCard(
                "why",
                "Zero false collisions in practice",
                "A 256-bit <b>SHA (Secure Hash Algorithm)</b> hash has 2²⁵⁶ possible values — the chance of two different chunks sharing a hash is practically zero.",
              ),
          },
          {
            label: "3 · Upload Chunks",
            html: true,
            text:
              rpPill("Stage 3 · Compress, encrypt & stream", "warn") +
              rpFlow("Missing 4 MB chunk → compress + TLS", "PUT to Block Svc / Signed S3 URL (resumable)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Vacuum-sealing a <b>single jacket into a locked pouch</b> and sending it via express courier — if the courier truck gets a flat tire, only that one pouch is resent!",
              ) +
              rpCard(
                "what",
                "Uploading only the missing blocks cleanly",
                "The client compresses each missing 4 <b>MB (megabytes)</b> chunk (e.g., gzip/zstd), encrypts it in transit over <b>TLS (Transport Layer Security)</b>, and uploads chunks in parallel to the <b>Block Service</b> (or directly to <b>Object Storage</b> via a short-lived presigned <b>HTTP (Hypertext Transfer Protocol)</b> <code>PUT</code> link with a 15-minute <b>TTL (Time To Live)</b>).",
              ) +
              rpCard(
                "good",
                "Built-in resumable uploads",
                "Because every chunk is independent and immutable, losing Wi-Fi at 80% means resuming at chunk 21 out of 25 — never restarting from 0%.",
              ),
          },
          {
            label: "4 · ACID Metadata",
            html: true,
            text:
              rpPill("Stage 4 · Atomic version commit", "ok") +
              rpFlow("All chunks stored → POST /commit (v1 → v2)", "ACID SQL transaction flips pointer atomically", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing all pages of a new newspaper edition <b>before</b> swapping the display rack out front — readers never see a half-printed issue!",
              ) +
              rpCard(
                "what",
                "Why metadata commits happen LAST",
                "Only after every missing chunk is safely durable in the <b>Object Store</b> does the client call <code>POST /commit</code> on the <b>Sync Service</b>. Inside one <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> transaction, the <b>Metadata DB (Database)</b> verifies the client's base version (<code>v1</code>), writes version <code>v2</code> with the new ordered chunk list, and records an entry in the change log.",
              ) +
              rpCard(
                "why",
                "What if someone else already saved v2?",
                "The optimistic version check (<code>WHERE version = 1</code>) rejects the overwrite cleanly so we never silently erase a teammate's edits — instead we trigger conflict resolution!",
              ),
          },
          {
            label: "5 · Notify Devices",
            html: true,
            text:
              rpPill("Stage 5 · Async change fan-out", "info") +
              rpFlow("Sync → Change Queue → Notification Svc", "Phone long-poll returns new cursor (< 2 s)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>news wire flashing a headline to every subscriber's radio</b>: the phone does not receive the whole 100-page report in the alert — just a tiny note saying “Report updated to v2!”",
              ) +
              rpCard(
                "what",
                "How other devices learn about v2 instantly",
                "Right after committing <code>v2</code>, the Sync Service publishes a lightweight change event to the <b>Change Queue</b>. The <b>Notification Service</b> looks up all online devices subscribed to that user or shared folder and immediately responds to their waiting <b>HTTP (Hypertext Transfer Protocol)</b> long-poll requests.",
              ) +
              rpCard(
                "good",
                "What if a phone is offline in airplane mode?",
                "No alert is lost! When the phone reconnects hours later, it simply sends its last saved <b>sync cursor</b> to <code>GET /changes?cursor=412</code> and catches up on every missed version.",
              ),
          },
          {
            label: "6 · Delta Download",
            html: true,
            text:
              rpPill("Stage 6 · Pull only missing blocks", "ok") +
              rpFlow("Phone compares v2 chunk list vs local", "Downloads 1 × 4 MB chunk → atomic file swap", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Downloading just the <b>one new Lego brick</b>, snapping it into a copy of your model on a side table, and swapping the finished model onto the shelf in one instant move!",
              ) +
              rpCard(
                "what",
                "How the phone reconstructs v2 safely",
                "Your phone fetches the new chunk list for <code>v2</code> from the <b>Sync Service</b>, sees it already owns 24 of the 25 hashes locally, downloads <b>only the 1 new 4 MB (megabytes) chunk</b> from the <b>Object Store</b> (or nearby edge cache), verifies its <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> hash, assembles the file in a temp path, and atomically renames it into place.",
              ) +
              rpCard(
                "good",
                "Zero half-synced corrupt files",
                "Atomic local rename guarantees that even if your phone battery dies mid-download, you still have the clean <code>v1</code> file — never a broken half-written document.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end 6-stage file sync lifecycle",
        subtitle: "From local OS save and SHA-256 dedup to atomic SQL commit, long-poll notify, and delta download",
        chain: [
          "1 · Watch & 4 MB Chunk",
          "2 · SHA-256 Dedup",
          "3 · Upload Delta Chunk",
          "4 · ACID SQL Commit",
          "5 · Queue → Long-Poll",
          "6 · Delta Download",
        ],
        items: [
          {
            badge: "Client",
            label: "Local Watcher + 4 MB Chunker + SHA-256",
            detail: "Detects saves instantly and skips unchanged blocks before sending a single byte over the network.",
            tone: "ok",
          },
          {
            badge: "Upload",
            label: "Compressed, Encrypted, Resumable Chunks",
            detail: "Uploads only missing chunks to Object Storage in parallel; Wi-Fi drops resume at the exact chunk.",
            tone: "warn",
          },
          {
            badge: "Commit",
            label: "ACID SQL Version Flip (v1 → v2)",
            detail: "Commits metadata only after chunks are durable, using optimistic version checks to catch conflicts.",
            tone: "info",
          },
          {
            badge: "Sync",
            label: "Queue → Long-Poll → Delta Pull",
            detail: "Alerts online devices in under 2 seconds; offline devices catch up anytime using their sync cursor.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to trace a single file edit from local chunking and SHA-256 dedup to atomic commit and phone delta sync."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four deep architectural trade-offs senior interviewers always probe",
      scene: {
        kind: "drv-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Fixed vs Rolling Chunk",
            html: true,
            text:
              rpPill("Chunk boundary trade-off", "info") +
              rpFlow("Fixed 4 MB: insert 1 byte shifts all boundaries", "Rolling Hash (CDC): only 1 chunk changes!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Splitting a book <b>every 20 pages blindly</b> (inserting 1 page at the start shifts every chapter!) versus splitting <b>at natural chapter headings</b> so inserting 1 page only changes Chapter 1!",
              ) +
              rpCard(
                "what",
                "Fixed-size chunks vs Content-Defined Chunking (CDC · Rolling Hash)",
                "• <b>Fixed 4 MB (megabytes) chunks:</b> super simple and fast to compute — works great for appending data or modifying bytes in place, <i>but</i> inserting 10 bytes at the very beginning of a file shifts every single chunk boundary, changing all 25 hashes!<br/>• <b>Content-Defined Chunking (Rabin rolling hash):</b> chooses chunk boundaries based on the data bytes themselves (averaging ~4 <b>MB (megabytes)</b>). Inserting text at the top changes <b>only the first chunk</b> while chunks 2–25 keep their exact same <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> hashes.",
              ) +
              rpCard(
                "why",
                "What to say in an interview",
                "Start with fixed 4 <b>MB (megabytes)</b> chunks for clarity, then proactively upgrade to <b>rolling-hash Content-Defined Chunking</b> when the interviewer asks about byte insertions at the start of large files.",
              ),
          },
          {
            label: "2/4 · Long-Poll vs WebSocket",
            html: true,
            text:
              rpPill("Notification protocol choice", "ok") +
              rpFlow("WebSocket: 2-way persistent (great for chat)", "HTTP Long-Poll: 1-way alerts (simpler for Drive)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Choosing a <b>one-way delivery doorbell (Long-Poll)</b> for occasional packages instead of paying for a <b>24/7 open phone line (WebSocket)</b> built for rapid back-and-forth chatting!",
              ) +
              rpCard(
                "what",
                "Why Dropbox & Drive prefer HTTP (Hypertext Transfer Protocol) Long-Polling",
                "• <b>HTTP (Hypertext Transfer Protocol) Long-Polling:</b> clients send a standard <code>GET /poll</code> request that waits up to 60 s and returns as soon as a file changes. It sails smoothly through strict corporate proxies, scales cleanly behind standard load balancers, and matches infrequent one-way file alerts.<br/>• <b>WebSockets:</b> shine for high-frequency bidirectional messaging (like Slack or live cursors), but add stateful connection stickiness and proxy headaches when devices only sync a few times an hour.",
              ) +
              rpCard(
                "good",
                "Bonus mobile optimization",
                "On sleeping phones, combine long-polling (when app is open) with OS push notifications (<b>APNs (Apple Push Notification service)</b> / <b>FCM (Firebase Cloud Messaging)</b>) so battery drain stays near zero.",
              ),
          },
          {
            label: "3/4 · Conflict Resolution",
            html: true,
            text:
              rpPill("Offline edits · Never lose work", "warn") +
              rpFlow("Laptop & Phone both edit v1 offline", "First wins v2 · Second saved as Conflicted Copy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two editors marking up <b>separate paper copies of Chapter 3 on an airplane</b>: when they land, instead of shredding one person's pages, the publisher saves both side by side so they can merge the best lines!",
              ) +
              rpCard(
                "what",
                "How optimistic versioning prevents silent data loss",
                "Suppose your laptop and phone both start from <code>v1</code> while offline. Your laptop reconnects first and commits <code>v1 → v2</code>. Minutes later, your phone tries to commit <code>base_version = 1</code>. The <b>Metadata DB (Database)</b> detects <code>current_version (2) ≠ base_version (1)</code>. Instead of overwriting <code>v2</code> (Last-Write-Wins, which destroys work!), the system saves the phone's upload as <code>Report (Phone's conflicted copy).pdf</code> and alerts the user.",
              ) +
              rpCard(
                "bad",
                "Avoid this common interview trap",
                "Never suggest “Last-Write-Wins based on device clock” for cloud storage — device clocks drift, and silently overwriting hours of someone's offline work breaks user trust forever.",
              ),
          },
          {
            label: "4/4 · Cold Tier & Dedup",
            html: true,
            text:
              rpPill("Storage economics at 1,000 PB", "info") +
              rpFlow("Hot chunks → Standard S3 · Old → Glacier", "Cross-user SHA-256 dedup + ref-count GC (Garbage Collection)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving <b>winter coats from your front hallway closet to cheap attic storage</b> in summer — you still own every coat, you just pay 5× less for space you rarely open!",
              ) +
              rpCard(
                "what",
                "Cutting petabyte storage bills without losing durability",
                "• <b>Cold storage tiering:</b> over 80% of stored files are rarely read after 90 days. Moving cold chunks and older version history to low-cost archive tiers (like S3 Glacier) cuts storage cost dramatically.<br/>• <b>Deduplication & Garbage Collection:</b> track a reference count per chunk hash (or run an offline mark-and-sweep job with a 30-day trash <b>TTL (Time To Live)</b>) so chunks are deleted only when zero users and zero version histories reference them.<br/>• <b>Security note:</b> encrypt chunks at rest; if using client-side zero-knowledge encryption, deduplicate <i>per user</i> instead of globally to prevent hash-probing leaks.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this point",
                "Showing you know the trade-off between <i>global deduplication</i> and <i>client-side encryption privacy</i> is a strong senior signal.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Key trade-offs: chunking, notifications, conflicts, and storage cost",
        subtitle: "Four architectural decisions that elevate a basic file-sync diagram to senior level",
        chain: [
          "Rolling Hash (CDC)",
          "HTTP Long-Poll",
          "Conflicted Copy (No Loss)",
          "Cold Tier + Dedup GC",
        ],
        items: [
          {
            badge: "Chunking",
            label: "Fixed 4 MB vs Rolling-Hash CDC",
            detail: "Rolling hashes keep downstream chunk boundaries stable even when bytes are inserted at the top.",
            tone: "ok",
          },
          {
            badge: "Notify",
            label: "HTTP Long-Polling over WebSockets",
            detail: "Firewall-friendly, simple to scale, and ideal for occasional one-way file-change alerts.",
            tone: "ok",
          },
          {
            badge: "Conflict",
            label: "Optimistic Version Check + Conflicted Copy",
            detail: "Never silently overwrites offline edits; preserves both versions cleanly for the user.",
            tone: "warn",
          },
          {
            badge: "Cost",
            label: "Cold Tiering + Ref-Counted Deduplication",
            detail: "Saves massive petabyte bills while honoring 30-day trash TTL and encryption boundaries.",
            tone: "info",
          },
        ],
      },
      text: ["Compare Fixed vs Rolling Chunks, Long-Poll vs WebSocket, Conflict Resolution, and Cold Tiering one decision at a time."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Adapt your cloud storage design to 4 real-world workloads",
      scene: {
        kind: "drv-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Solo Multi-Device Sync",
            html: true,
            text:
              rpPill("Best fit: 4 MB Delta + Long-Poll + Local Index", "ok") +
              rpFlow("Laptop edit → 1 chunk up → Phone pulls 1 chunk", "Sub-2 s sync · Minimal battery & data", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>one person's work desk and home desk mirror-synced</b>: only 2–3 devices listen to your folder, so updates zip straight across with zero crowd!",
              ) +
              rpCard(
                "what",
                "Optimizing for an individual across laptop, desktop, and phone",
                "Each user has 2–5 linked devices. Shard the <b>Metadata DB (Database)</b> by <code>user_id</code>, cache hot file lists in <b>RAM (Random Access Memory)</b>, use <b>4 MB (megabytes)</b> delta sync, and let phones use <b>on-demand placeholders</b> (showing file names locally while downloading bytes only when tapped) so a 1 <b>TB (terabytes)</b> Drive fits on a 128 <b>GB (gigabytes)</b> phone.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "Once a user shares folders with big teams, shard metadata by <code>namespace_id</code> (shared folder root) rather than <code>user_id</code> so folder edits stay on a single shard.",
              ),
          },
          {
            label: "Shared Team Folder",
            html: true,
            text:
              rpPill("Best fit: Namespace Shard + Async Fan-Out + ACLs (Access Control Lists)", "info") +
              rpFlow("1 save in 200-person folder → Change Queue", "Async fan-out + Optimistic conflict guard", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Posting a <b>memo on a company department bulletin board</b>: instead of the author walking to 200 desks personally, the mailroom broadcasts the update and checks badges at the door!",
              ) +
              rpCard(
                "what",
                "Handling 200 teammates editing the same project folder",
                "Shared folders introduce two spikes: <b>permission checks</b> (Viewer vs Editor) and <b>notification fan-out</b> (1 edit wakes 600 devices). Key the metadata shard by <code>namespace_id</code>, cache folder permissions in Redis <b>RAM (Random Access Memory)</b>, push change events through the <b>Change Queue</b> for async fan-out, and enforce strict optimistic version checks to catch concurrent edits.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never duplicate file chunks for every teammate in a shared folder — store chunks once in the <b>Object Store</b> and point every member's folder view to the same shared namespace.",
              ),
          },
          {
            label: "Huge Video & Design Files",
            html: true,
            text:
              rpPill("Best fit: Parallel Chunks + Rolling Hash + Direct S3", "warn") +
              rpFlow("10 GB video → 2,500 chunks (parallel PUT)", "Direct presigned S3 upload · Instant resume", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening <b>8 highway toll lanes at once</b> for a convoy of 2,500 trucks — and sending them straight to the warehouse dock instead of routing through the downtown office!",
              ) +
              rpCard(
                "what",
                "Uploading 10 GB (gigabytes) 4K videos and CAD (Computer-Aided Design) models smoothly",
                "Streaming 10 <b>GB (gigabytes)</b> through your application servers wastes double bandwidth and ties up workers. Issue short-lived <b>presigned S3 URLs</b> (15-min <b>TTL (Time To Live)</b>) so clients upload 6–8 chunks in parallel directly to <b>Object Storage</b>, use rolling-hash chunking for tiny timeline edits, and stream downloads through a nearby <b>CDN (Content Delivery Network)</b> edge.",
              ) +
              rpCard(
                "good",
                "Extra win for creative teams",
                "If a 10 <b>GB (gigabytes)</b> upload pauses at 94% when a laptop lid closes, reopening the lid uploads only the remaining 6% (150 chunks) and commits cleanly.",
              ),
          },
          {
            label: "Offline Travel & Mobile",
            html: true,
            text:
              rpPill("Best fit: Local Queue + Sync Cursor + Conflict Copy", "info") +
              rpFlow("Edit offline on flight → reconnect → cursor catch-up", "Zero lost work · Clean conflict copy if needed", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing <b>letters in an outbox tray during a flight</b>: the moment the plane lands and Wi-Fi returns, the tray mails your edits in order and checks if any replies arrived while you were in the air!",
              ) +
              rpCard(
                "what",
                "Keeping sync rock-solid on airplanes and spotty cellular networks",
                "Store pending edits in a durable local queue inside the client's <b>SQLite</b> database. When connectivity returns, first pull missed remote changes via <code>GET /changes?cursor=last_id</code>, then upload missing chunks with exponential backoff. If a remote edit modified the same file while you were offline, save a <b>Conflicted Copy</b> so zero work is lost.",
              ) +
              rpCard(
                "why",
                "Why pull-before-push is cleaner",
                "Pulling remote metadata changes first lets the client detect conflicts locally before wasting cellular data uploading redundant chunks.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how chunking, sharding, fan-out, and offline sync adapt to different workloads."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "drv-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second whiteboard pitch", "ok") +
              rpFlow("4 MB Chunks + SHA-256 → S3 Object Store", "ACID SQL Meta DB + Queue + HTTP Long-Poll", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Summarizing a smart shipping company in four lines</b>: split cargo into barcoded 4-pound boxes (chunks + SHA-256), store boxes in durable warehouses (Object Store), track manifests in an atomic ledger (ACID SQL), and buzz every branch via a pager (Queue + Long-Poll)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I separate Cloud Storage into two clean planes: a <b>Data Plane</b> for heavy file bytes and a <b>Control Plane</b> for tiny metadata. On the client, a watcher splits edited files into <b>4 MB (megabytes)</b> chunks, hashes each with <b>SHA-256 (Secure Hash Algorithm 256-bit)</b>, and uploads only missing delta chunks to durable <b>Object Storage</b> (1,000 <b>PB (petabytes)</b> scale). Once chunks are saved, the <b>Sync Service</b> commits the new version atomically in a sharded <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>Metadata DB (Database)</b> (50 <b>TB (terabytes)</b>) and drops a change event onto a queue. Our <b>Notification Service</b> wakes linked devices via <b>HTTP (Hypertext Transfer Protocol)</b> long-polling in under 2 seconds so they pull only the tiny delta.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this pitch",
                "It immediately establishes the Data Plane vs Control Plane split, delta chunking, strong metadata consistency, and low-latency cross-device sync in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Tiny Edit Cost",
            html: true,
            text:
              rpPill("Follow-up 1 · Delta sync & rolling hashes", "ok") +
              rpFlow("Edit 1 line in 100 MB file", "4 MB chunks (or Rolling Hash CDC) → upload 1 block!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Replacing <b>one torn page in a 100-page binder</b> instead of printing and mailing the entire binder again — and using chapter markers so inserting a page at the front does not shift the rest!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“We never re-upload the entire 100 <b>MB (megabytes)</b> file. The client splits it into <b>4 MB (megabytes)</b> chunks, hashes each with <b>SHA-256 (Secure Hash Algorithm 256-bit)</b>, and checks with the <b>Sync Service</b> which hashes are missing — uploading only the 1 changed block (~96% bandwidth saved). If the user inserts bytes at the very beginning of the file, fixed boundaries would shift, so we upgrade to <b>Content-Defined Chunking</b> with a Rabin rolling hash so chunks 2 through 25 keep their exact same hashes.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Forgetting the byte-insertion edge case on fixed-size chunks — mentioning rolling-hash chunking immediately signals senior depth.",
              ),
          },
          {
            label: "Q2 · Offline Conflict",
            html: true,
            text:
              rpPill("Follow-up 2 · Optimistic locking & conflict copies", "warn") +
              rpFlow("Two devices edit v1 offline", "First commits v2 · Second gets Conflicted Copy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two co-authors editing <b>printed copies of the same draft on separate flights</b>: when both land, we keep both copies side by side rather than throwing one author's notebook in the trash!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Every commit carries the client's <code>base_version</code> and runs an optimistic concurrency check inside our <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>Metadata DB (Database)</b>. When Laptop reconnects first, <code>v1</code> advances to <code>v2</code>. When Phone later tries to commit against <code>base_version = 1</code>, the database rejects the overwrite. Instead of silently dropping Phone's work with Last-Write-Wins, we save it as a separate <b>Conflicted Copy</b> file and let the user merge safely.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you prioritize user data safety over naive timestamp-based overwrites when clients go offline.",
              ),
          },
          {
            label: "Q3 · Fast Sync Alert",
            html: true,
            text:
              rpPill("Follow-up 3 · Change Queue + HTTP Long-Poll", "info") +
              rpFlow("Commit v2 → Change Queue → Notify Svc", "Long-poll wakes online devices · Cursor catches offline", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant pager for guests sitting inside</b> plus a <b>pickup board at the door</b> for anyone who stepped outside — nobody misses their order and nobody keeps pestering the kitchen!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“After committing <code>v2</code>, the Sync Service publishes a lightweight change event to a <b>Change Queue</b> (Kafka) so large shared-folder fan-out never slows down the uploader. Online devices hold an open <b>HTTP (Hypertext Transfer Protocol)</b> long-poll connection to our stateless <b>Notification Service</b>, which responds in under 2 seconds so clients pull only the missing 4 <b>MB (megabytes)</b> chunks. Offline devices simply pass their last <b>sync cursor</b> to <code>GET /changes</code> when they reconnect.”</i>",
              ) +
              rpCard(
                "good",
                "Bonus senior signal",
                "Explaining why <b>HTTP (Hypertext Transfer Protocol)</b> long-polling beats WebSockets for infrequent one-way file alerts (firewall compatibility + simpler scaling).",
              ),
          },
          {
            label: "Q4 · Save Storage",
            html: true,
            text:
              rpPill("Follow-up 4 · Dedup, compression & cold tiering", "ok") +
              rpFlow("SHA-256 Dedup + Compression + Cold Archive", "Reference-counted GC after 30-day trash TTL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Vacuum-packing clothes, keeping only one shared copy of identical textbooks, and moving old boxes to a cheap attic</b> — you cut warehouse rent dramatically while keeping every item safe!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“At <b>1,000 PB (petabytes)</b> scale, we save storage in four layers: first, <b>compress</b> chunks (zstd/gzip) before upload; second, <b>deduplicate</b> identical 4 <b>MB (megabytes)</b> blocks by their <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> hash (per-user if zero-knowledge encrypted); third, move untouched files and old versions to cheaper <b>cold archive tiers</b> (like S3 Glacier); and fourth, run asynchronous <b>garbage collection</b> to reclaim orphaned or deleted chunks after a 30-day trash <b>TTL (Time To Live)</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Deleting chunks immediately when one user hits Delete — if another user or an older file version still references that deduplicated chunk hash, you would corrupt their file!",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Cloud Storage pitch and all 4 follow-up questions on delta edits, offline conflicts, fast sync alerts, and storage savings."],
      learned: 5,
    }),
  ],
};
