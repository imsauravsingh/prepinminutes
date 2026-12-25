import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a File Upload Service — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Pick a File, Smart Upload, Ready & Share (no jargon!)
 *   2 Core Design         · Control Plane (Ticket) vs Data Plane (Bytes)
 *   3 Scope & Chunks      · Scope, Why Skip App, Presigned URL, Multipart Chunks, Resume & Checksum, Async Workers
 *   4 System Diagram      · Interactive isometric flow — why each box exists & its drawback
 *   5 Full Architecture   · Naive Proxy, Presigned Pass, Multipart 5 MB, Resume Check, Virus & Thumb, CDN Serve
 *   6 Safety & Cost       · Small vs Huge, Orphan Cleanup, Security Checks, Storage Tiers
 *   7 Scenarios           · Profile Avatar, 10 GB Video, Medical PDF, Mobile Drop-Out
 *   8 Interview           · Full flow, Q1 · Presigned URL, Q2 · Network Drops, Q3 · Virus Safety, Q4 · Orphan Files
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

export const fileUploadStorageLesson: Lesson = {
  slug: "file-upload-storage",
  title: "Design a File Upload Service",
  subtitle:
    "Design a scalable file upload and storage service (like Dropbox, Google Drive, or S3): split the tiny Control Plane from heavy Data Plane bytes using presigned URLs (Uniform Resource Locators), multipart 5 MB (megabytes) chunks, resumable SHA (Secure Hash Algorithm) checksums, async virus scanning, and CDN (Content Delivery Network) downloads.",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "client", label: "Clients", caption: "Web & mobile apps", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "cdn", label: "CDN Edge", sub: "fast downloads", shape: "hex", color: "cdn", icon: "globe", u: 6, v: -2.5, size: 0.9 },
    { id: "api", label: "Upload\nAPI", sub: "presigned URLs", shape: "hex", color: "server", icon: "server", u: 6, v: 4, size: 0.96 },
    { id: "meta", label: "Meta DB", sub: "status + SHA", shape: "cyl", color: "db", icon: "db", u: 6, v: 11.4, size: 0.84 },
    { id: "s3", label: "Object\nStore", sub: "S3 / Blob chunks", shape: "cyl", color: "cache", icon: "layers", u: 12, v: 4, size: 0.84 },
    { id: "queue", label: "Event\nQueue", sub: "upload-complete", shape: "hex", color: "lb", icon: "route", u: 12, v: 11.4, size: 0.86 },
    { id: "scan", label: "Virus\nScanner", sub: "malware + MIME", shape: "hex", color: "dns", icon: "key", u: 18, v: 1.5, size: 0.86 },
    { id: "thumb", label: "Resize &\nTranscode", sub: "thumbs + HLS", shape: "hex", color: "server", icon: "layers", u: 18, v: 7.5, size: 0.86 },
    { id: "notify", label: "Notify\nService", sub: "webhook / push", shape: "hex", color: "cdn", icon: "globe", u: 18, v: 13.5, size: 0.84 },
  ],
  links: [
    { a: "client", b: "api" },
    { a: "client", b: "s3", via: [[0, 1], [12, 1]] },
    { a: "client", b: "cdn", via: [[0, -2.5]] },
    { a: "cdn", b: "s3", via: [[12, -2.5]] },
    { a: "api", b: "meta" },
    { a: "api", b: "s3", dash: true },
    { a: "s3", b: "queue", dash: true },
    { a: "queue", b: "scan", via: [[15, 11], [15, 1.5]] },
    { a: "queue", b: "thumb", via: [[15, 11], [15, 7.5]] },
    { a: "queue", b: "notify", via: [[15, 11], [15, 13.5]] },
  ],
  metricsSpec: [],
  learn: [
    "Split the tiny Control Plane (Upload API + Meta DB) from heavy Data Plane bytes using short-lived presigned URLs (Uniform Resource Locators)",
    "Upload multi-gigabyte files reliably with 5 MB (megabytes) multipart chunks, parallel streams, and SHA (Secure Hash Algorithm) checksums for resumability",
    "Keep uploads fast and safe with an async Event Queue feeding Virus Scanner (malware + MIME check), Resize/Transcode workers, and notifications",
    "Serve global downloads cheaply from a CDN (Content Delivery Network) edge and tier cold files from hot to archive storage",
    "Prevent orphan storage leaks with TTL (Time To Live) lifecycle rules and answer the top 4 senior interview follow-ups",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a file upload service does for everyday users",
      scene: {
        kind: "upl-intro",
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
              rpFlow("Attach trip-4k.mp4 (2 GB) to email", "Bounced · Over 25 MB limit!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying to shove a <b>giant moving box through a tiny home mailbox slot</b> — it gets stuck immediately and bounces right back to you!",
              ) +
              rpCard(
                "what",
                "Why a user needs a File Upload Service",
                "Everyday email and chat apps reject large files (usually over 25 MB) and lose all progress if your Wi-Fi blinks halfway through. Look at the red bounce error on the phone uploader and the empty Cloud Vault on the right — press <b>Next</b> to fix it!",
              ),
          },
          {
            label: "2 · Pick a File",
            html: true,
            text:
              rpPill("User action · Camera Roll", "info") +
              rpFlow("Pick trip-4k.mp4 (2 GB) from phone", "Ready to split into 4 pieces", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Setting your suitcase on a <b>courier counter</b> — whether it is a small envelope or a heavy trunk, the service accepts it without complaining!",
              ) +
              rpCard(
                "what",
                "What the user does first",
                "Pick any file in the Camera Roll on the left (<code>trip-4k.mp4 · 2 GB</code>, a 40 MB report, or a 2 MB photo) and tap <b>Upload in Pieces →</b>. The app prepares your file to travel safely into the Cloud Vault.",
              ),
          },
          {
            label: "3 · Smart Upload",
            html: true,
            text:
              rpPill("Resilient upload · Small pieces", "warn") +
              rpFlow("Send pieces 1/4 → 4/4", "Wi-Fi drops at 50% → Resume at 3/4!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving a big puzzle <b>one numbered tray at a time</b>: if you trip on tray 3, trays 1 and 2 are already safe on the table so you never start over!",
              ) +
              rpCard(
                "what",
                "How the upload survives bad Wi-Fi",
                "Instead of sending one giant fragile stream, the phone splits the file into numbered pieces (<code>1/4</code> to <code>4/4</code>). Try toggling <b>Wi-Fi Drop</b> or tapping <b>Pause / Resume</b> — pieces <code>1/4</code> and <code>2/4</code> stay saved in the Cloud Vault, so you never restart from 0%!",
              ),
          },
          {
            label: "4 · Ready & Share",
            html: true,
            text:
              rpPill("End payoff · Safe link & preview", "ok") +
              rpFlow("Copy drop.app share link", "Friend previews or downloads instantly!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a gift in a <b>secure pickup locker</b> and texting your friend the locker code — they open it whenever they want without clogging their inbox!",
              ) +
              rpCard(
                "what",
                "What happens when the upload finishes",
                "All 4 pieces snap together in the <b>Cloud Vault</b>, get checked for safety, and turn into a <b>Ready to share ✓</b> link. Tap <b>Copy Link</b> or <b>Preview</b> on the right! Apps like <code>Google Drive</code>, <code>Dropbox</code>, <code>iCloud</code>, and <code>WeTransfer</code> work the exact same way.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see what a file upload service does for everyday users before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two planes every file upload service must split: Control vs Data",
      scene: {
        kind: "upl-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Control Plane (Ticket)",
            html: true,
            text:
              rpPill("Tiny JSON · Fast & Stateless", "info") +
              rpFlow("POST /uploads/init (file name + size)", "200 OK → Presigned URL + uploadId (< 50 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking in at a <b>freight warehouse front desk</b>: you tell the receptionist your box size and ID, and they hand you a stamped <b>dock pass for Bay #14</b> — you never drag a 200-pound crate through the lobby!",
              ) +
              rpCard(
                "what",
                "What the Control Plane (Ticket) does",
                "The client sends a tiny <b>HTTP (Hypertext Transfer Protocol)</b> request (~1 KB) to our <b>Upload API (Application Programming Interface)</b> with the filename, byte size, and content type. The server checks user permissions, creates a <code>PENDING</code> row in the <b>Meta DB (Database)</b>, and signs a short-lived <b>presigned URL (Uniform Resource Locator)</b> valid for 15 minutes using <b>IAM (Identity and Access Management)</b> credentials.",
              ) +
              rpCard(
                "good",
                "Why keeping it tiny scales effortlessly",
                "Because zero file bytes touch our <b>API (Application Programming Interface)</b> servers, a small stateless fleet handles tens of thousands of upload handshakes per second under a strict <b>p99 (99th percentile)</b> latency <b>SLA (Service Level Agreement)</b>.",
              ),
          },
          {
            label: "2 · Data Plane (Bytes)",
            html: true,
            text:
              rpPill("Heavy Bytes · Direct to Object Store", "warn") +
              rpFlow("PUT chunk 1..N → Object Store (S3)", "ETag per 5 MB chunk → Complete upload", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Driving your delivery truck <b>straight to Loading Bay #14</b> with your stamped dock pass and unloading boxes directly onto the warehouse conveyor belt — zero congestion in the front lobby!",
              ) +
              rpCard(
                "what",
                "What the Data Plane (Bytes) does",
                "Using the <b>presigned URL (Uniform Resource Locator)</b>, the browser or mobile app streams raw file bytes <b>directly</b> into cloud Object Storage (like Amazon S3 or Google Cloud Storage). For large files, the client splits bytes into <b>5 MB (megabytes)</b> multipart chunks, uploads them in parallel, and only calls our <b>API (Application Programming Interface)</b> again when all chunks finish.",
              ) +
              rpCard(
                "why",
                "Why splitting the two planes is the #1 rule",
                "Streaming a <b>10 GB (gigabytes)</b> video through your app servers eats 2× bandwidth, ties up worker threads for 20 minutes, and causes <b>RAM (Random Access Memory)</b> crashes — direct-to-storage solves all three at once!",
              ),
          },
        ],
      },
      text: ["Click Control Plane (Ticket) and Data Plane (Bytes) to see why separating tiny metadata from heavy file bytes is the foundation of every upload service."],
      learned: 1,
    }),

    base({
      short: "Scope & Chunks",
      tag: "TECHNIQUE",
      title: "Size the bytes first, then master presigned URLs, chunks, and async workers",
      scene: {
        kind: "upl-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope, Sizing & Chunks",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify scale before drawing", "info") +
              rpFlow("20M uploads/day · Avg 5 MB · Max 10 GB", "100 TB/day raw · ~36 PB/yr · High durability", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking a <b>moving company whether you are shipping envelopes or grand pianos</b> before picking a van — a 50 KB profile picture and a 10 GB video need totally different ramps!",
              ) +
              rpCard(
                "what",
                "Lock in functional scope & back-of-the-envelope sizing",
                "<b>In scope:</b> upload files from 50 KB up to <b>10 GB (gigabytes)</b>, pause/resume on shaky networks, scan for viruses, generate previews, and serve fast downloads.<br/><b>Illustrative scale:</b> 20M uploads/day × 5 <b>MB (megabytes)</b> average = <b>100 TB (terabytes)</b>/day (~36 petabytes/year) and ~1.2 <b>GB (gigabytes)</b>/s average ingress (~3.5 GB/s peak).<br/><b>Non-functional SLA (Service Level Agreement):</b> 99.999999999% (11 nines) durability via Object Storage and under <b>200 ms (milliseconds)</b> <b>p99 (99th percentile)</b> for API handshakes.",
              ) +
              rpCard(
                "why",
                "What this math decides immediately",
                "At <b>100 TB (terabytes)</b>/day, you cannot store files in a relational <b>DB (Database)</b> and you cannot proxy raw bytes through app servers — you must use Object Storage + direct uploads.",
              ),
          },
          {
            label: "2 · Why Skip App",
            html: true,
            text:
              rpPill("Avoid the proxy bottleneck", "bad") +
              rpFlow("Naive: Client → App Server → Object Store", "2× network bill · Tied-up threads · OOM (Out of Memory)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Making a <b>restaurant waiter carry every 50-pound sack of flour</b> from the delivery truck through the dining room into the kitchen — guests wait forever and the waiter collapses!",
              ) +
              rpCard(
                "what",
                "Why proxying files through App Servers breaks at scale",
                "If a user uploads a <b>10 GB (gigabytes)</b> file through your <b>Upload API (Application Programming Interface)</b>, your server must pay for incoming bandwidth from the user <i>and</i> outgoing bandwidth to Object Storage (2× cost). Worse, each slow mobile upload holds an open socket and memory buffer for minutes, starving tiny <b>API (Application Programming Interface)</b> requests like login or metadata reads.",
              ) +
              rpCard(
                "good",
                "The architectural fix",
                "Keep the <b>Upload API (Application Programming Interface)</b> strictly for tiny JSON control messages and let the client push raw bytes straight into Object Storage.",
              ),
          },
          {
            label: "3 · Presigned URL",
            html: true,
            text:
              rpPill("Temporary cryptographic pass", "ok") +
              rpFlow("Upload API signs URL (IAM + 15m TTL)", "Client PUTs directly to private bucket", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>one-time valet parking pass stamped with your license plate and a 15-minute expiry</b> — the garage gate lets you drop off <i>only</i> your car in <i>only</i> your assigned slot, then locks behind you!",
              ) +
              rpCard(
                "what",
                "How a Presigned URL (Uniform Resource Locator) works",
                "Our storage bucket stays <b>100% private</b>. After authenticating the user, the <b>Upload API (Application Programming Interface)</b> uses its private <b>IAM (Identity and Access Management)</b> key to sign a temporary <b>URL (Uniform Resource Locator)</b> locked to three rules: exact object key, exact max byte size / content type, and a short <b>TTL (Time To Live)</b> (e.g., 15 minutes). The client sends an <b>HTTP (Hypertext Transfer Protocol)</b> <code>PUT</code> straight to that URL.",
              ) +
              rpCard(
                "good",
                "Zero exposed secrets",
                "The client never sees our master <b>IAM (Identity and Access Management)</b> credentials, and if someone leaks the URL 20 minutes later, the expired signature is rejected automatically.",
              ),
          },
          {
            label: "4 · Multipart Chunks",
            html: true,
            text:
              rpPill("Split big files into 5 MB pieces", "ok") +
              rpFlow("10 GB file → 2,000 × 5 MB chunks", "Upload 4–6 in parallel · Retry only failed piece", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Mailing a <b>1,000-page encyclopedia in 20 numbered folders</b> instead of one giant crate: four couriers carry folders at once, and if Folder #14 gets rained on, you only reprint Folder #14!",
              ) +
              rpCard(
                "what",
                "Why 5 MB (megabytes) multipart uploads beat single PUT",
                "A single <b>HTTP (Hypertext Transfer Protocol)</b> <code>PUT</code> breaks if Wi-Fi drops at 98% — forcing a full restart from 0%. With <b>Multipart Upload</b>, the client slices large files into <b>5 MB (megabytes)</b> chunks (the standard S3 minimum part size), uploads 4–6 chunks concurrently to saturate bandwidth, and receives an <code>ETag</code> (a unique chunk hash/receipt) per part. Finally, one <code>CompleteMultipartUpload</code> call stitches the parts together server-side.",
              ) +
              rpCard(
                "why",
                "Why 5 MB–10 MB is the sweet spot",
                "Too small (e.g., 64 KB) wastes thousands of <b>HTTP (Hypertext Transfer Protocol)</b> handshakes; too large (e.g., 500 MB) wastes too much progress when a single chunk retries.",
              ),
          },
          {
            label: "5 · Resume & Checksum",
            html: true,
            text:
              rpPill("Resumable + Byte-Verified", "info") +
              rpFlow("GET /uploads/:id/parts + SHA-256 hash", "Skip uploaded chunks · Catch corrupted bytes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>checklist with tamper-proof wax seals</b>: when your train exits a tunnel, you check which numbered boxes already arrived at the warehouse and verify each seal before shipping the remaining ones!",
              ) +
              rpCard(
                "what",
                "How pause/resume and SHA (Secure Hash Algorithm) integrity work",
                "Each uploaded chunk is recorded in the <b>Meta DB (Database)</b> (or queried via <code>ListParts</code>) along with its <b>SHA (Secure Hash Algorithm)</b>-256 digest and <code>ETag</code>. If the user's phone loses signal at 64%, the app asks <code>GET /uploads/:id/parts</code>, sees chunks 1–128 already succeeded, and resumes straight at chunk 129. Matching the <b>SHA (Secure Hash Algorithm)</b> checksum guarantees zero silent bit flips.",
              ) +
              rpCard(
                "good",
                "Bonus win: instant deduplication",
                "When two users upload the exact same <b>SHA (Secure Hash Algorithm)</b>-256 file hash (within an org), you can even point both metadata rows to the same stored blob and skip uploading duplicate bytes!",
              ),
          },
          {
            label: "6 · Async Workers",
            html: true,
            text:
              rpPill("Off the critical path · Event-driven", "ok") +
              rpFlow("Object Store event → Event Queue", "Virus Scan + Thumbnail/HLS + Notify user", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping off film at a <b>photo lab</b>: you get your receipt in 5 seconds and walk out, while technicians in the back room check for damage, develop prints, and text you when they are ready!",
              ) +
              rpCard(
                "what",
                "Why heavy processing runs asynchronously after upload",
                "Scanning a <b>2 GB (gigabytes)</b> archive for malware or transcoding a 4K video takes seconds to minutes. As soon as Object Storage finalizes the file, it emits an event onto an <b>Event Queue</b> (like Kafka or SQS). Independent worker pools pull jobs to run <b>Virus Scanning</b>, verify true <b>MIME (Multipurpose Internet Mail Extensions)</b> magic bytes, build thumbnails, and flip the <b>Meta DB (Database)</b> status from <code>SCANNING</code> to <code>READY</code>.",
              ) +
              rpCard(
                "good",
                "Why users feel instant speed",
                "The upload finishes with <code>202 Accepted</code> immediately, and if a worker crashes mid-resize, the queue retries automatically without asking the user to re-upload.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 100 TB/day sizing to chunked, resumable, event-driven uploads",
        subtitle: "How skipping app servers, presigned URLs, 5 MB chunks, and async workers fit together",
        chain: [
          "100 TB/day Scope",
          "Skip App Proxy",
          "Presigned URL (15m TTL)",
          "5 MB Multipart + SHA",
          "Event Queue → Workers",
        ],
        items: [
          {
            badge: "Scope",
            label: "20M uploads/day · 100 TB (terabytes)/day",
            detail: "Files range from 50 KB avatars to 10 GB (gigabytes) videos; object storage gives 11-nines durability.",
            tone: "info",
          },
          {
            badge: "Pass",
            label: "Presigned URL (Uniform Resource Locator)",
            detail: "Upload API signs a 15-minute IAM (Identity and Access Management) pass so bytes bypass app servers.",
            tone: "ok",
          },
          {
            badge: "Chunks",
            label: "5 MB (megabytes) Multipart + SHA Checksums",
            detail: "Parallel chunk uploads saturate bandwidth, resume cleanly after drops, and verify byte integrity.",
            tone: "ok",
          },
          {
            badge: "Async",
            label: "Event Queue → Virus Scan & Thumbnails",
            detail: "Heavy malware scanning and media transcoding run off the critical path so uploads return fast.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to size 100 TB/day, bypass app servers with presigned URLs, slice 5 MB chunks, verify SHA checksums, and offload workers."],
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
      show: ["client", "cdn", "api", "meta", "s3", "queue", "scan", "thumb", "notify"],
      flows: [
        { from: "client", to: "api", kind: "request", count: 2, speed: 0.52, label: "init URL" },
        { from: "api", to: "meta", kind: "request", count: 1, speed: 0.45, label: "PENDING" },
        { from: "client", to: "s3", kind: "heavy", count: 3, speed: 0.55, label: "5 MB chunks" },
        { from: "s3", to: "queue", kind: "health", count: 2, speed: 0.42, label: "complete" },
        { from: "queue", to: "scan", kind: "lookup", count: 1, speed: 0.44, label: "scan" },
        { from: "queue", to: "thumb", kind: "request", count: 1, speed: 0.44, label: "resize" },
        { from: "queue", to: "notify", kind: "health", count: 1, speed: 0.38, label: "ready" },
        { from: "client", to: "cdn", kind: "lookup", count: 2, speed: 0.58, label: "download" },
      ],
      captions: {
        s3: "direct bytes · 11-9s durability",
      },
      explains: "thumb",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full File Upload Architecture — End to End",
          html: true,
          view: {
            explains: "thumb",
            show: ["client", "cdn", "api", "meta", "s3", "queue", "scan", "thumb", "notify"],
            flows: [
              { from: "client", to: "api", kind: "request", count: 2, speed: 0.52, label: "init URL" },
              { from: "api", to: "meta", kind: "request", count: 1, speed: 0.45, label: "PENDING" },
              { from: "client", to: "s3", kind: "heavy", count: 3, speed: 0.55, label: "5 MB chunks" },
              { from: "s3", to: "queue", kind: "health", count: 2, speed: 0.42, label: "complete" },
              { from: "queue", to: "scan", kind: "lookup", count: 1, speed: 0.44, label: "scan" },
              { from: "queue", to: "thumb", kind: "request", count: 1, speed: 0.44, label: "resize" },
              { from: "queue", to: "notify", kind: "health", count: 1, speed: 0.38, label: "ready" },
              { from: "client", to: "cdn", kind: "lookup", count: 2, speed: 0.58, label: "download" },
            ],
            captions: {
              s3: "direct bytes · 11-9s durability",
            },
          },
          text:
            rpPill("Live Blueprint · Control vs Data Plane", "info") +
            rpFlow("Client → Upload API (ticket) + Direct → Object Store", "Queue → Scan/Resize + CDN Downloads", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A modern <b>air-cargo terminal</b>: shippers grab a pass at the front desk (<b>Upload API</b>), log the tracking number (<b>Meta DB</b>), drive cargo straight into the hangar (<b>Object Store</b>), drop a completion slip in the pneumatic tube (<b>Event Queue</b>) for customs (<b>Virus Scanner</b>) and repackers (<b>Resize &amp; Transcode</b>), while recipients pick up copies from local pickup lockers (<b>CDN Edge</b>)!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each component one by one. For every box, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it brings.",
            ),
        },
        {
          id: "api",
          label: "2 · Upload API",
          title: "Upload API — Auth, Quotas & Presigned URL Minting",
          html: true,
          view: {
            explains: "api",
            show: ["client", "api", "meta"],
            flows: [
              { from: "client", to: "api", kind: "request", count: 3, speed: 0.55, label: "POST /init" },
              { from: "api", to: "meta", kind: "request", count: 2, speed: 0.48, label: "save row" },
            ],
            captions: {
              api: "tiny JSON · signs 15m URL",
            },
          },
          text:
            rpPill("Control Plane · Zero File Bytes", "info") +
            rpFlow("POST /uploads/init → Auth + Quota check", "Returns Presigned URL (15m TTL)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>concert box office checking your ID and printing a QR wristband</b> — the clerk never carries your backpack into the stadium, so the line moves in seconds!",
            ) +
            rpCard(
              "what",
              "Why we added the Upload API (Application Programming Interface)",
              "Verifies user authentication, enforces storage quotas (e.g., max <b>10 GB (gigabytes)</b> per file), logs an upload session in the <b>Meta DB (Database)</b>, and mints short-lived <b>presigned URLs (Uniform Resource Locators)</b> using <b>IAM (Identity and Access Management)</b> keys so raw bytes skip our servers completely.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds one extra <b>HTTP (Hypertext Transfer Protocol)</b> round-trip (~30–50 <b>ms (milliseconds)</b>) before bytes start flowing, and requires careful <b>CORS (Cross-Origin Resource Sharing)</b> and signature clock-skew handling.",
            ),
        },
        {
          id: "meta",
          label: "3 · Meta DB",
          title: "Metadata Database — Tracking State, Chunks & SHA Checksums",
          html: true,
          view: {
            explains: "meta",
            show: ["api", "meta", "s3"],
            flows: [
              { from: "api", to: "meta", kind: "request", count: 2, speed: 0.5, label: "PENDING → READY" },
              { from: "api", to: "s3", kind: "health", count: 1, speed: 0.38, label: "verify parts" },
            ],
            captions: {
              meta: "fileId · owner · status · SHA",
            },
          },
          text:
            rpPill("Source of Truth · Tiny Rows", "info") +
            rpFlow("fileId → owner, size, MIME, SHA, state", "PENDING → SCANNING → READY (or QUARANTINED)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>library card catalog</b> that records every book's title, owner, shelf aisle, and checkout status — tiny index cards instead of stuffing actual books into the drawer!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Meta DB (Database)",
              "Object Storage is terrible at listing “all files owned by user #42 sorted by date” or tracking partial chunk receipts. A relational or key-value <b>DB (Database)</b> stores tiny metadata rows (<code>file_id</code>, <code>s3_key</code>, <code>sha256</code>, <code>status</code>, <code>uploaded_parts</code>) for instant queries, resumable checkpoints, and permission checks.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Creates a <b>dual-write consistency challenge</b>: if a client finishes uploading to Object Storage but crashes before telling the API, the Meta DB still reads <code>PENDING</code> until an event or sweeper reconciles it.",
            ),
        },
        {
          id: "s3",
          label: "4 · Object Store",
          title: "Object Store (S3 / Cloud Blob) — Durable Byte Storage",
          html: true,
          view: {
            explains: "s3",
            show: ["client", "api", "s3"],
            flows: [
              { from: "client", to: "api", kind: "request", count: 1, speed: 0.45, label: "1 · get URL" },
              { from: "client", to: "s3", kind: "heavy", count: 3, speed: 0.56, label: "2 · PUT 5 MB" },
              { from: "api", to: "s3", kind: "health", count: 1, speed: 0.38, label: "3 · complete" },
            ],
            captions: {
              s3: "multipart · 3+ AZ replicas",
            },
          },
          text:
            rpPill("Data Plane · 11-Nines Durability", "ok") +
            rpFlow("Client PUTs 5 MB chunks directly", "Object Store stitches & replicates across zones", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>fireproof, multi-city bank vault with massive loading bays</b> — built specifically to swallow millions of heavy boxes simultaneously and keep three copies so a storm never loses one!",
            ) +
            rpCard(
              "what",
              "Why we added Object Storage (S3 / Blob)",
              "Absorbs <b>100 TB (terabytes)</b>/day of raw bytes at pennies per <b>GB (gigabytes)</b>, natively supports <b>5 MB (megabytes)</b> multipart stitching, replicates across multiple availability zones for 99.999999999% durability, and automatically triggers lifecycle rules to delete abandoned uploads.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Object Storage is <b>immutable</b> (you cannot edit byte #500 in place without re-uploading a part) and has higher first-byte latency (~30–100 <b>ms (milliseconds)</b>) than a nearby edge cache.",
            ),
        },
        {
          id: "queue",
          label: "5 · Queue",
          title: "Event Queue — Decoupling Uploads from Heavy Background Work",
          html: true,
          view: {
            explains: "queue",
            show: ["s3", "queue", "scan", "thumb", "notify"],
            flows: [
              { from: "s3", to: "queue", kind: "health", count: 2, speed: 0.46, label: "ObjectCreated" },
              { from: "queue", to: "scan", kind: "lookup", count: 1, speed: 0.45, label: "job 1" },
              { from: "queue", to: "thumb", kind: "request", count: 1, speed: 0.45, label: "job 2" },
              { from: "queue", to: "notify", kind: "health", count: 1, speed: 0.4, label: "job 3" },
            ],
            captions: {
              queue: "durable buffer · retries + DLQ",
            },
          },
          text:
            rpPill("Async Spine · Spike Absorber", "warn") +
            rpFlow("Object Store ObjectCreated event", "Queue fans out to Scan, Resize & Notify", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>kitchen order rail holding paper tickets</b>: even if 50 diners order at once, the waiter clips every ticket in 1 second and returns to guests while cooks work through the rail safely!",
            ) +
            rpCard(
              "what",
              "Why we added an Event Queue",
              "Decouples the fast upload handshake from slow, crash-prone media work. If 10,000 users upload videos simultaneously, the queue buffers every <code>ObjectCreated</code> event, lets worker fleets auto-scale smoothly, and retries failed jobs with a <b>DLQ (Dead Letter Queue)</b> instead of dropping files.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Introduces <b>eventual consistency</b>: a file stays in <code>SCANNING</code> state for a few seconds after upload finishes, and workers must be <b>idempotent</b> so duplicate queue deliveries never create duplicate thumbnails.",
            ),
        },
        {
          id: "workers",
          label: "6 · Scan/Resize",
          title: "Virus Scanner, Transcoder & Notify Workers",
          html: true,
          view: {
            explains: "thumb",
            show: ["queue", "scan", "thumb", "notify"],
            flows: [
              { from: "queue", to: "scan", kind: "lookup", count: 2, speed: 0.48, label: "malware + MIME" },
              { from: "queue", to: "thumb", kind: "request", count: 2, speed: 0.48, label: "thumbs + HLS" },
              { from: "queue", to: "notify", kind: "health", count: 2, speed: 0.44, label: "status READY" },
            ],
            captions: {
              notify: "quarantine or publish READY",
            },
          },
          text:
            rpPill("Processing Fleet · Safety + Previews", "ok") +
            rpFlow("Quarantine bucket → Scan + MIME check", "Clean → Thumbnails/HLS + Notify READY", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Airport <b>baggage X-ray machines plus size-sorting belts</b>: every bag is scanned for danger before entering the terminal, and oversized items get neatly packed for fast delivery!",
            ) +
            rpCard(
              "what",
              "Why we added Virus Scanner, Resize & Notify Workers",
              "• <b>Virus Scanner</b> inspects raw bytes in an isolated quarantine bucket and checks real <b>MIME (Multipurpose Internet Mail Extensions)</b> magic bytes (blocking an <code>.exe</code> disguised as <code>cat.jpg</code>).<br/>• <b>Resize &amp; Transcode</b> generates WebP thumbnails and adaptive <b>HLS (HTTP Live Streaming)</b> video streams.<br/>• <b>Notify Service</b> updates the <b>Meta DB (Database)</b> to <code>READY</code> and sends a webhook or push notification.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Video transcoding and deep malware scanning are <b>CPU-heavy and expensive</b>, so you must isolate scanners in sandboxes (to prevent parser exploits) and cap concurrent jobs per tenant.",
            ),
        },
        {
          id: "cdn",
          label: "7 · CDN",
          title: "CDN Edge — Fast Global Downloads & Egress Savings",
          html: true,
          view: {
            explains: "cdn",
            show: ["client", "cdn", "s3"],
            flows: [
              { from: "client", to: "cdn", kind: "lookup", count: 3, speed: 0.62, label: "95% edge hit" },
              { from: "cdn", to: "s3", kind: "request", count: 1, speed: 0.4, label: "5% origin fill" },
            ],
            captions: {
              cdn: "signed URLs · edge cache",
            },
          },
          text:
            rpPill("Read Layer · Low Latency Downloads", "ok") +
            rpFlow("Client GET → Nearest CDN Edge (~15 ms)", "Cache miss → Origin Object Store (5%)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Stocking <b>popular snacks at every neighborhood corner store</b> instead of making every shopper drive 500 miles to the central factory — downloads feel instant and factory traffic drops 20×!",
            ) +
            rpCard(
              "what",
              "Why we added a CDN (Content Delivery Network)",
              "Downloads are usually 10×–100× more frequent than uploads. A <b>CDN (Content Delivery Network)</b> caches clean, <code>READY</code> files at edge points of presence close to users (~15 <b>ms (milliseconds)</b> instead of 200+ ms) and slashes expensive cloud Object Storage egress fees. Private files use signed CDN cookies or short-lived signed <b>URLs (Uniform Resource Locators)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Deleting or revoking a private file requires <b>cache invalidation</b> or short <b>TTL (Time To Live)</b> signed tokens, and rarely downloaded 10 <b>GB (gigabytes)</b> archives can evict hotter thumbnails unless you configure cache rules carefully.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end File Upload Service system diagram",
        subtitle: "Every component from presigned handshake to durable storage, scanning, and CDN downloads",
        chain: [
          "Clients (Web/Mobile)",
          "Upload API + Meta DB",
          "Direct → Object Store",
          "Event Queue",
          "Scan + Resize + Notify",
          "CDN Edge Downloads",
        ],
        items: [
          {
            badge: "Control",
            label: "Upload API + Meta DB (Database)",
            detail: "Authenticates users, enforces quotas, records PENDING state + SHA checksums, and mints 15-minute presigned URLs.",
            tone: "info",
          },
          {
            badge: "Data",
            label: "Object Store (S3 / Cloud Blob)",
            detail: "Receives 5 MB (megabytes) multipart chunks directly from clients with 11-nines durability across availability zones.",
            tone: "ok",
          },
          {
            badge: "Async",
            label: "Event Queue → Virus Scanner & Transcoder",
            detail: "Scans quarantined uploads for malware + true MIME types, generates thumbnails/HLS, and notifies clients when READY.",
            tone: "warn",
          },
          {
            badge: "Read",
            label: "CDN (Content Delivery Network) Edge",
            detail: "Serves hot downloads globally in ~15 ms using signed URLs/cookies while cutting origin egress cost.",
            tone: "ok",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Evolve from naive proxy uploads to presigned, chunked, scanned, CDN scale",
      scene: {
        kind: "upl-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Naive Proxy",
            html: true,
            text:
              rpPill("Stage 1 · Simplest MVP (breaks fast)", "bad") +
              rpFlow("Client → App Server → Object Store", "2× bandwidth · Blocked threads · Crashes on 10 GB", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Funneling an entire <b>firehose through a tiny garden-hose nozzle</b> in your living room — the pressure bursts the pipe before the pool is even 10% full!",
              ) +
              rpCard(
                "what",
                "Stage 1: Streaming bytes through the App Server",
                "In a toy prototype, the client sends <code>POST /upload</code> with the entire file body to the app server, which buffers it in <b>RAM (Random Access Memory)</b> or local disk and re-uploads it to Object Storage.",
              ) +
              rpCard(
                "bad",
                "Why Stage 1 fails in production",
                "You pay double network egress, slow mobile clients pin app worker threads for minutes, and a burst of <b>1 GB (gigabytes)</b> uploads exhausts server memory and triggers cascading timeouts.",
              ),
          },
          {
            label: "2 · Presigned Pass",
            html: true,
            text:
              rpPill("Stage 2 · Split Control & Data Planes", "ok") +
              rpFlow("1) API mints 15m URL · 2) Client PUTs → S3", "Zero bytes hit App Server · 10× cheaper", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a mover a <b>digital gate PIN that works for 15 minutes</b> so they drive directly to the storage unit without clogging the front office!",
              ) +
              rpCard(
                "what",
                "Stage 2: Direct-to-storage via Presigned URL (Uniform Resource Locator)",
                "The client asks <code>POST /uploads/init</code>, gets a signed <b>IAM (Identity and Access Management)</b> upload <b>URL (Uniform Resource Locator)</b> bound to a unique object key and max content length, and streams bytes straight into a private quarantine bucket.",
              ) +
              rpCard(
                "good",
                "Immediate architecture win",
                "App server bandwidth drops by 99%+, small files (< 5 <b>MB (megabytes)</b>) finish in a single round-trip, and storage credentials stay safely on the server.",
              ),
          },
          {
            label: "3 · Multipart 5 MB",
            html: true,
            text:
              rpPill("Stage 3 · Parallel 5 MB Chunks", "ok") +
              rpFlow("Split 10 GB → 2,000 × 5 MB parts (4–6 parallel)", "CompleteMultipart stitches in Object Store", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using <b>six checkout lanes simultaneously</b> to scan a giant shopping cart instead of waiting behind one slow cashier!",
              ) +
              rpCard(
                "what",
                "Stage 3: Multipart chunking for large files",
                "For files over 5–10 <b>MB (megabytes)</b>, the <b>Upload API (Application Programming Interface)</b> initiates a multipart upload session and issues presigned <b>URLs (Uniform Resource Locators)</b> per <b>5 MB (megabytes)</b> part. The client uploads 4–6 chunks in parallel, collects each part's <code>ETag</code>, and triggers <code>POST /uploads/:id/complete</code> once all parts land.",
              ) +
              rpCard(
                "good",
                "Why it unlocks huge files",
                "Parallel streams maximize upload speed (saturating fast fiber or 5G) and support files up to <b>5 TB (terabytes)</b> in cloud Object Storage.",
              ),
          },
          {
            label: "4 · Resume Check",
            html: true,
            text:
              rpPill("Stage 4 · Survive Network Drops", "info") +
              rpFlow("Wi-Fi drops at 64% → GET /parts + SHA check", "Resume at chunk #129 · Zero lost progress", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>video game auto-save checkpoint every 5 minutes</b> — if the power flickers, you respawn at Checkpoint 128 instead of restarting Level 1!",
              ) +
              rpCard(
                "what",
                "Stage 4: Resumable uploads with SHA (Secure Hash Algorithm) verification",
                "Every finished chunk records its <code>partNumber</code>, <code>ETag</code>, and <b>SHA (Secure Hash Algorithm)</b>-256 checksum in the <b>Meta DB (Database)</b>. When a mobile client reconnects after a tunnel or Wi-Fi drop, it queries which parts succeeded, skips them, and retries only the missing chunks with exponential backoff.",
              ) +
              rpCard(
                "why",
                "Why interviewers probe this stage",
                "Resumability proves your design works on real-world flaky mobile networks, not just gigabit office Ethernet.",
              ),
          },
          {
            label: "5 · Virus & Thumb",
            html: true,
            text:
              rpPill("Stage 5 · Quarantine → Scan → Publish", "warn") +
              rpFlow("Quarantine bucket → Queue → Scan + Resize", "Clean → Move to Clean bucket · Status READY", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hospital receiving dock that inspects and sterilizes every package</b> in a sealed side room before allowing it onto the main floor!",
              ) +
              rpCard(
                "what",
                "Stage 5: Async malware scanning, MIME check & thumbnails",
                "Raw uploads always land in a locked <b>Quarantine Bucket</b> that cannot be downloaded publicly. An <code>ObjectCreated</code> event triggers sandboxed workers to scan for viruses, verify true <b>MIME (Multipurpose Internet Mail Extensions)</b> file headers, strip dangerous <b>EXIF (camera/GPS) metadata</b>, and generate thumbnails or video streams. Only clean files move to the <b>Clean Bucket</b> and flip to <code>READY</code> in the <b>Meta DB (Database)</b>.",
              ) +
              rpCard(
                "bad",
                "Never skip quarantine",
                "Serving a file directly from the upload bucket before scanning turns your domain into a malware distribution host!",
              ),
          },
          {
            label: "6 · CDN Serve",
            html: true,
            text:
              rpPill("Stage 6 · Global Edge Downloads", "ok") +
              rpFlow("GET /files/:id → Signed CDN URL (~15 ms)", "95% Edge Hit · Origin protected", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Mailing a bestseller from a <b>local bookstore two blocks away</b> instead of shipping every single copy from the printing press overseas!",
              ) +
              rpCard(
                "what",
                "Stage 6: Fast, secure downloads through CDN (Content Delivery Network)",
                "Once a file is <code>READY</code>, the <b>API (Application Programming Interface)</b> checks read permissions and issues a short-lived signed <b>CDN (Content Delivery Network)</b> <b>URL (Uniform Resource Locator)</b> (or signed cookie for multi-file galleries). Users download at edge speeds (~15 <b>ms (milliseconds)</b> first byte), and range requests let video players seek instantly without downloading the whole file.",
              ) +
              rpCard(
                "good",
                "Huge cost & latency payoff",
                "Serving repeat downloads from edge PoPs (Points of Presence) cuts cloud storage egress bills dramatically and shields Object Storage during viral traffic spikes.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end File Upload Service evolution (6 production stages)",
        subtitle: "How each stage removes a real bottleneck from naive proxy to global CDN delivery",
        chain: [
          "1 · Naive Proxy (Avoid)",
          "2 · Presigned URL",
          "3 · 5 MB Multipart",
          "4 · Resume + SHA",
          "5 · Quarantine & Scan",
          "6 · Signed CDN Serve",
        ],
        items: [
          {
            badge: "Direct",
            label: "Presigned URL (Uniform Resource Locator)",
            detail: "Eliminates 2× bandwidth and memory exhaustion by sending raw bytes directly from client to Object Storage.",
            tone: "ok",
          },
          {
            badge: "Chunks",
            label: "5 MB (megabytes) Multipart + Resume Checkpoints",
            detail: "Uploads 4–6 parts in parallel and resumes from the last verified SHA (Secure Hash Algorithm) chunk after drops.",
            tone: "info",
          },
          {
            badge: "Safety",
            label: "Quarantine Bucket → Virus & MIME Workers",
            detail: "Never exposes raw uploads until sandboxed scanners verify safety and promote files to the Clean Bucket.",
            tone: "warn",
          },
          {
            badge: "Edge",
            label: "Signed CDN (Content Delivery Network) Downloads",
            detail: "Delivers hot media globally in ~15 ms with HTTP byte-range support and lower egress spend.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to evolve from a naive proxy bottleneck to presigned URLs, 5 MB chunks, resumability, quarantine scanning, and CDN serving."],
      learned: 3,
    }),

    base({
      short: "Safety & Cost",
      tag: "TECHNIQUE",
      title: "Four production trade-offs interviewers always probe: size, orphans, security, cost",
      scene: {
        kind: "upl-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Safety & Cost",
        moments: [
          {
            label: "1 · Small vs Huge",
            html: true,
            text:
              rpPill("Adaptive upload strategy", "info") +
              rpFlow("< 5 MB → Single presigned PUT", ">= 5 MB → Multipart 5 MB chunks", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending a <b>postcard in one envelope</b> versus shipping a <b>sectional sofa in numbered boxes</b> — using five boxes for a postcard wastes tape and time!",
              ) +
              rpCard(
                "what",
                "Why one upload mode does not fit every file size",
                "• <b>Small files (< 5 MB (megabytes)), like avatars or receipts:</b> use a <b>single presigned PUT</b>. Only 2 requests total (<code>init</code> + <code>PUT</code>) for lowest latency.<br/>• <b>Large files (≥ 5 MB (megabytes) up to 10 GB (gigabytes)):</b> switch automatically to <b>Multipart Upload</b> with parallel 5 MB chunks (scaling up to 16–64 MB chunks for multi-gigabyte videos so total part count stays under the 10,000-part S3 limit).",
              ) +
              rpCard(
                "good",
                "Clean client SDK rule",
                "Hide this threshold inside your upload client library so product teams simply call <code>upload(file)</code> and always get the optimal path.",
              ),
          },
          {
            label: "2 · Orphan Cleanup",
            html: true,
            text:
              rpPill("Stop silent storage leaks", "warn") +
              rpFlow("User closes tab at 40% → Half-uploaded parts sit in S3", "Lifecycle TTL (24h) + Meta DB sweeper deletes them", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>gym locker room that automatically clears unclaimed lockers every night at midnight</b> — otherwise abandoned bags fill every locker and you pay for a bigger building!",
              ) +
              rpCard(
                "what",
                "How orphan uploads leak money — and the 2-layer fix",
                "If a user uploads 4 <b>GB (gigabytes)</b> of a 10 <b>GB (gigabytes)</b> video and closes their laptop forever, those unfinished multipart chunks still sit in Object Storage and bill you every single month!<br/>• <b>Layer 1 (Storage Lifecycle Rule):</b> configure an automatic bucket <b>TTL (Time To Live)</b> rule (e.g., <code>AbortIncompleteMultipartUpload</code> after 24 hours) so Object Storage purges abandoned parts for free.<br/>• <b>Layer 2 (Meta DB Sweeper):</b> a scheduled job marks stale <code>PENDING</code> rows as <code>EXPIRED</code> and removes any unreferenced blobs.",
              ) +
              rpCard(
                "good",
                "Zero manual cleanup needed",
                "Storage lifecycle rules run natively inside S3/GCS with zero app-server CPU cost.",
              ),
          },
          {
            label: "3 · Security Checks",
            html: true,
            text:
              rpPill("Defense in depth · Never trust filenames", "bad") +
              rpFlow("Quarantine + Magic-Byte MIME + Virus Scan", "Signed URLs + Content-Disposition: attachment", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking <b>inside a suitcase at customs instead of trusting a sticker that says “clothes”</b> — an attacker can rename <code>virus.html</code> to <code>resume.pdf</code> in one second!",
              ) +
              rpCard(
                "what",
                "Five security layers every upload service needs",
                "1) <b>Strict presigned bounds:</b> lock max byte size, exact key, and 15-minute <b>TTL (Time To Live)</b> via <b>IAM (Identity and Access Management)</b>.<br/>2) <b>Magic-byte MIME (Multipurpose Internet Mail Extensions) check:</b> inspect actual file header bytes (e.g., <code>%PDF-</code>), never trust the <code>.pdf</code> extension.<br/>3) <b>Quarantine + Virus Scan:</b> isolate raw uploads until scanned clean.<br/>4) <b>Separate download domain + <code>Content-Disposition: attachment</code>:</b> blocks stored <b>XSS (Cross-Site Scripting)</b> if a user uploads malicious HTML/SVG.<br/>5) <b>Encryption:</b> <b>TLS (Transport Layer Security)</b> in transit + server-side encryption (<b>AES-256 (Advanced Encryption Standard)</b> / <b>KMS (Key Management Service)</b>) at rest.",
              ) +
              rpCard(
                "bad",
                "Classic fresher mistake",
                "Serving user-uploaded files on your main app domain (<code>app.com/uploads/evil.html</code>) — that lets malicious scripts steal session cookies!",
              ),
          },
          {
            label: "4 · Storage Tiers",
            html: true,
            text:
              rpPill("Slash 36 PB/yr storage bills", "ok") +
              rpFlow("0–30d Hot Standard → 30–90d Infrequent → 90d+ Archive", "Up to 80–90% cheaper at petabyte scale", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>today's clothes in your bedroom closet, winter coats in the attic, and old tax folders in a cheap self-storage box</b> — fast access for what you wear now, pennies for what you rarely touch!",
              ) +
              rpCard(
                "what",
                "Lifecycle tiering across hot, warm, and cold storage",
                "At <b>100 TB (terabytes)</b>/day (~36 petabytes/year), storing every file forever on Hot Standard Object Storage (~$0.023/GB/mo) costs millions per month. Most files are accessed heavily in the first 30 days and rarely thereafter.<br/>• <b>0–30 days:</b> Hot Standard tier (instant reads).<br/>• <b>30–90 days:</b> Infrequent Access tier (~45% cheaper).<br/>• <b>90+ days:</b> Glacier / Deep Archive tier (~85–95% cheaper, minutes-to-hours restore).",
              ) +
              rpCard(
                "good",
                "Senior cost-awareness signal",
                "Mentioning automated lifecycle tiering + orphan abort rules shows you design for the monthly cloud bill, not just diagrams.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Production safety, orphan cleanup, and petabyte cost controls",
        subtitle: "Four high-leverage trade-offs that protect your users and your cloud bill",
        chain: [
          "Adaptive Size (< 5 MB vs Multipart)",
          "24h TTL Orphan Cleanup",
          "Quarantine + Magic-Byte MIME",
          "Hot → Warm → Cold Tiers",
        ],
        items: [
          {
            badge: "Size",
            label: "Single PUT (< 5 MB) vs Multipart (≥ 5 MB)",
            detail: "Avoids chunk overhead on tiny icons while unlocking parallel resumable uploads for 10 GB videos.",
            tone: "info",
          },
          {
            badge: "Orphans",
            label: "24h Lifecycle Abort + Meta DB Sweeper",
            detail: "Automatically purges abandoned multipart chunks and expired PENDING rows so leaks never accumulate.",
            tone: "warn",
          },
          {
            badge: "Security",
            label: "Quarantine + Magic-Byte MIME + Separate Domain",
            detail: "Stops disguised malware and stored XSS by verifying real headers and serving downloads from a sandbox domain.",
            tone: "bad",
          },
          {
            badge: "Cost",
            label: "Automated Storage Tiering (Hot → Cold)",
            detail: "Moves aging files to Infrequent Access and Archive tiers to cut petabyte-scale storage bills by 80%+.",
            tone: "ok",
          },
        ],
      },
      text: ["Inspect the 4 production trade-offs: Small vs Huge files, Orphan Cleanup, Security Checks, and Storage Tiers."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right file upload setup for 4 real-world workloads",
      scene: {
        kind: "upl-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "1 · Profile Avatar",
            html: true,
            text:
              rpPill("Best fit: Single Presigned PUT + Resize + CDN", "ok") +
              rpFlow("200 KB image → Single PUT (< 5 MB)", "Async WebP resize (64px/256px) → Public CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Snapping a <b>passport photo at an express booth</b>: one quick shot, cropped into standard wallet sizes in 2 seconds, and printed everywhere you need it!",
              ) +
              rpCard(
                "what",
                "Why a Profile Avatar skips multipart complexity",
                "A 200 KB–2 <b>MB (megabytes)</b> image is well below the <b>5 MB (megabytes)</b> multipart threshold. Mint a single short-lived <b>presigned URL (Uniform Resource Locator)</b> with strict <code>max-size: 5 MB</code> and <code>image/*</code> bounds. An async worker verifies true image magic bytes, strips GPS EXIF tags, outputs 64px/256px WebP thumbnails, and caches them globally on the <b>CDN (Content Delivery Network)</b> with immutable versioned filenames.",
              ) +
              rpCard(
                "good",
                "Why versioned URLs beat cache purges",
                "Naming the new avatar <code>u42-v2.webp</code> instead of overwriting <code>u42.webp</code> updates instantly everywhere without waiting for CDN invalidation!",
              ),
          },
          {
            label: "2 · 10 GB Video",
            html: true,
            text:
              rpPill("Best fit: Multipart + Parallel + Async HLS", "warn") +
              rpFlow("10 GB video → 16 MB parallel chunks", "Queue → Distributed HLS transcoding → CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Shipping a <b>movie reel in numbered canisters by express courier</b>, then slicing it into 4-second clips at the studio so viewers on phones or TVs stream smoothly without buffering!",
              ) +
              rpCard(
                "what",
                "Handling a massive 10 GB (gigabytes) creator video",
                "Use <b>Multipart Upload</b> with 16–32 <b>MB (megabytes)</b> chunks and 4–6 parallel connections so the creator saturates their uplink and survives Wi-Fi blips. After <code>CompleteMultipartUpload</code>, the <b>Event Queue</b> triggers a distributed transcoder fleet to split the video into adaptive bitrate <b>HLS (HTTP Live Streaming)</b> segments (1080p, 720p, 480p) served via <b>CDN (Content Delivery Network)</b> byte-range caching.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never transcode a <b>10 GB (gigabytes)</b> video synchronously inside the upload completion request — it takes minutes and will time out every <b>HTTP (Hypertext Transfer Protocol)</b> gateway.",
              ),
          },
          {
            label: "3 · Medical PDF",
            html: true,
            text:
              rpPill("Best fit: Strict Quarantine + KMS + Short Signed URL", "info") +
              rpFlow("Patient PDF → KMS Encrypt + Virus/MIME Scan", "Private bucket · 60-sec signed download · Audit log", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending a <b>sealed medical chart in a tamper-evident envelope</b> that only the assigned doctor can open with a 60-second badge tap — and every single viewing is logged!",
              ) +
              rpCard(
                "what",
                "Securing a sensitive Medical PDF (Portable Document Format)",
                "A healthcare <b>PDF (Portable Document Format)</b> must never sit on a public <b>CDN (Content Delivery Network)</b>. Upload via <b>presigned URL (Uniform Resource Locator)</b> into a KMS-encrypted Quarantine Bucket, scan for embedded PDF malware/macros and verify <code>%PDF-</code> <b>MIME (Multipurpose Internet Mail Extensions)</b> magic bytes, and keep it in a private bucket. Every download checks role permissions, writes an audit trail, and returns a <b>60-second signed URL</b> with <code>Cache-Control: no-store</code>.",
              ) +
              rpCard(
                "good",
                "Compliance & safety built in",
                "Short-lived signed links + per-download audit logs satisfy strict healthcare privacy rules with zero exposed long-term links.",
              ),
          },
          {
            label: "4 · Mobile Drop-Out",
            html: true,
            text:
              rpPill("Best fit: Small 5 MB Chunks + Resume + SHA", "ok") +
              rpFlow("Subway tunnel kills 4G at 58% → Reconnect", "GET /parts → Resume at chunk #59 + SHA verify", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending a <b>long text story one short paragraph at a time while riding a train</b> — whenever signal returns, you pick up right on the next paragraph instead of retyping from page one!",
              ) +
              rpCard(
                "what",
                "Surviving flaky cellular uploads on mobile apps",
                "Mobile networks swing from 5G to zero bars in seconds. Keep chunks small (<b>5 MB (megabytes)</b>, or even 1–2 MB with a resumable protocol like <b>tus</b> — an open resumable-upload protocol) so a dropped chunk loses minimal data. Persist the <code>uploadId</code> locally on the phone, query <code>GET /uploads/:id/parts</code> on reconnect, retry failed chunks with exponential backoff + jitter, and verify every chunk's <b>SHA (Secure Hash Algorithm)</b>-256 digest.",
              ) +
              rpCard(
                "why",
                "Why users love this",
                "A seamless pause/resume progress bar turns a frustrating failed upload into a background task that finishes reliably on its own.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how chunk size, encryption, scanning, resumability, and CDN delivery adapt to the workload."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "upl-interview",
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
              rpFlow("Control Plane (API + Meta DB) ≠ Data Plane (Direct → S3)", "5 MB Chunks + Queue (Scan/Resize) + CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Explaining a cargo airport in one breath</b>: front desk issues a timed pass (Presigned URL), trucks unload straight into the vault in 5 MB crates (Multipart), customs inspects in the back (Async Queue), and corner lockers hand out copies (CDN)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For a scalable file upload service, my core rule is splitting the <b>Control Plane</b> from the <b>Data Plane</b> so raw bytes never bottleneck our app servers. First, the client calls our stateless <b>Upload API (Application Programming Interface)</b>, which checks auth and quotas, creates a <code>PENDING</code> row in the <b>Meta DB (Database)</b>, and mints a short-lived <b>presigned URL (Uniform Resource Locator)</b> via <b>IAM (Identity and Access Management)</b>. Next, the client uploads directly to a private Quarantine Object Store — single <code>PUT</code> under 5 <b>MB (megabytes)</b>, or parallel 5 MB multipart chunks with <b>SHA (Secure Hash Algorithm)</b> checksums for resumable large files. Once complete, Object Storage pushes an event to an <b>Event Queue</b> so async workers run virus + <b>MIME (Multipurpose Internet Mail Extensions)</b> scanning and thumbnailing before marking the file <code>READY</code> and serving downloads via a <b>CDN (Content Delivery Network)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "In 30 seconds you nail scalability (no proxy), reliability (chunks + resume), security (quarantine + scan), and read speed (CDN).",
              ),
          },
          {
            label: "Q1 · Presigned URL",
            html: true,
            text:
              rpPill("Follow-up 1 · Security & Bypassing App", "ok") +
              rpFlow("Private bucket + 15m IAM signature", "Locked to key + max size + content type", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving a guest a <b>single-use elevator keycard locked to Floor 7 for 15 minutes</b> — they never touch the master building key and cannot sneak into any other floor!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Streaming bytes through app servers doubles network cost and ties up worker threads. Instead, our bucket stays private and our <b>Upload API (Application Programming Interface)</b> signs a short-lived <b>presigned URL (Uniform Resource Locator)</b> using server-side <b>IAM (Identity and Access Management)</b> credentials. We lock the signature to one exact object key, a strict maximum byte size, allowed content type, and a short 15-minute <b>TTL (Time To Live)</b> — so the client uploads straight to storage without ever seeing our secrets or overwriting another user's files.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Making the S3 bucket public-write or embedding cloud <b>IAM (Identity and Access Management)</b> keys inside the mobile app binary!",
              ),
          },
          {
            label: "Q2 · Network Drops",
            html: true,
            text:
              rpPill("Follow-up 2 · Resumable Multipart", "info") +
              rpFlow("5 MB chunks + ETag & SHA-256 per part", "GET /parts on reconnect → Retry only missing chunks", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Saving your progress after every chapter</b> — if your battery dies on Chapter 12, you reopen straight to Chapter 12 instead of starting at page one!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For large or mobile uploads, we slice the file into <b>5 MB (megabytes)</b> multipart chunks and upload 4–6 in parallel. Each finished chunk returns an <code>ETag</code> and is tracked alongside its <b>SHA (Secure Hash Algorithm)</b>-256 hash in our <b>Meta DB (Database)</b> (or queried via <code>ListParts</code>). If Wi-Fi drops at 70%, the client saves the <code>uploadId</code> locally, asks which chunks already landed when it reconnects, and uploads only the remaining parts with exponential backoff — verifying the final checksum so zero bytes are silently corrupted.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning adaptive chunk sizing (5 MB on shaky mobile, 16–32 MB on fast desktop for 10 GB videos) shows real production judgment.",
              ),
          },
          {
            label: "Q3 · Virus Safety",
            html: true,
            text:
              rpPill("Follow-up 3 · Quarantine & MIME Defense", "warn") +
              rpFlow("Upload → Quarantine Bucket → Sandboxed Scan", "Verify MIME magic bytes → Promote to Clean Bucket", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Airport customs inspecting every bag in a separate back room</b> before letting passengers carry it into the terminal — nobody gets handed an unchecked suitcase!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“We never serve files directly from the upload bucket. Every upload lands in an isolated <b>Quarantine Bucket</b> with status <code>SCANNING</code>. An <b>Event Queue</b> triggers sandboxed workers to run antivirus scanning and inspect actual <b>MIME (Multipurpose Internet Mail Extensions)</b> magic bytes — so an executable renamed to <code>report.pdf</code> is caught immediately. Only clean files are copied to the Clean Bucket and marked <code>READY</code>. We also serve downloads from a separate sandbox domain with <code>Content-Disposition: attachment</code> to block stored XSS.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Checking only the filename extension (<code>.jpg</code> or <code>.pdf</code>) on the client side — attackers spoof extensions trivially.",
              ),
          },
          {
            label: "Q4 · Orphan Files",
            html: true,
            text:
              rpPill("Follow-up 4 · Lifecycle Cleanup & Tiers", "bad") +
              rpFlow("Abandoned 40% upload → Silent monthly S3 bill", "24h Lifecycle Abort TTL + DB Sweeper + Cold Tiers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>automatic nightly street sweeper</b> that clears abandoned shopping carts before they block the whole parking lot — zero manual effort!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When users cancel or close their browser mid-upload, incomplete multipart chunks stay in Object Storage and quietly inflate our bill. I solve this in two layers: first, enable a native Object Storage lifecycle <b>TTL (Time To Live)</b> rule (<code>AbortIncompleteMultipartUpload</code> after 24 hours) so the cloud provider automatically deletes abandoned parts for free; second, run a lightweight <b>Meta DB (Database)</b> sweeper that expires stale <code>PENDING</code> rows and removes unreferenced objects. Long-term, lifecycle policies also tier aging files from Hot to Archive storage to cut petabyte costs.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Checks whether you think about operational hygiene and cloud cost leaks after day one, not just the happy path.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second File Upload Service pitch and all 4 interview follow-up questions on presigned URLs, network drops, virus safety, and orphan files."],
      learned: 5,
    }),
  ],
};
